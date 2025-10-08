from fastapi import FastAPI, APIRouter, HTTPException, Depends, BackgroundTasks
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import httpx
import json
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="AI Meal Planner", description="AI-powered meal planning with grocery ordering and video recipes")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security_scheme = HTTPBearer(auto_error=False)

# Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    picture: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserSession(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MealPlanRequest(BaseModel):
    dietary_preferences: List[str] = Field(default=[], description="e.g., vegetarian, gluten-free, low-carb")
    allergies: List[str] = Field(default=[], description="e.g., nuts, dairy, shellfish")
    cuisine_preference: Optional[str] = Field(default=None, description="e.g., Italian, Asian, Mexican")
    days: int = Field(default=7, description="Number of days for meal plan")
    people: int = Field(default=2, description="Number of people")
    budget_range: Optional[str] = Field(default=None, description="e.g., low, medium, high")
    cooking_time: Optional[str] = Field(default=None, description="e.g., quick (under 30min), medium (30-60min), long (60min+)")

class Recipe(BaseModel):
    name: str
    ingredients: List[str]
    instructions: List[str]
    prep_time: str
    cook_time: str
    servings: int
    difficulty: str
    cuisine_type: Optional[str] = None
    nutritional_info: Optional[Dict[str, Any]] = None

class MealPlan(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    days: int
    people: int
    recipes: Dict[str, List[Recipe]]  # {"day_1": [breakfast, lunch, dinner], ...}
    grocery_list: List[str] = Field(default=[])
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    preferences: MealPlanRequest

class GroceryListItem(BaseModel):
    ingredient: str
    quantity: str
    category: str
    estimated_price: Optional[float] = None

class VideoRecipe(BaseModel):
    title: str
    video_id: str
    thumbnail_url: str
    duration: str
    channel_name: str
    description: str
    url: str

# Authentication helpers
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security_scheme)) -> Optional[User]:
    if not credentials:
        return None
    
    try:
        # Check session token
        session = await db.user_sessions.find_one({
            "session_token": credentials.credentials,
            "expires_at": {"$gt": datetime.now(timezone.utc)}
        })
        
        if not session:
            return None
            
        # Get user
        user_data = await db.users.find_one({"id": session["user_id"]}, {"_id": 0})
        if not user_data:
            return None
            
        return User(**user_data)
    except Exception as e:
        logging.error(f"Authentication error: {e}")
        return None

async def require_auth(current_user: User = Depends(get_current_user)) -> User:
    if not current_user:
        raise HTTPException(status_code=401, detail="Authentication required")
    return current_user

# AI Service
class AIService:
    def __init__(self):
        self.api_key = os.environ.get('EMERGENT_LLM_KEY')
        if not self.api_key:
            raise ValueError("EMERGENT_LLM_KEY not found in environment")
    
    async def generate_meal_plan(self, request: MealPlanRequest) -> Dict[str, List[Recipe]]:
        """Generate a meal plan using AI"""
        try:
            # Create chat instance
            chat = LlmChat(
                api_key=self.api_key,
                session_id=str(uuid.uuid4()),
                system_message="You are a professional nutritionist and chef assistant. Generate detailed, healthy, and delicious meal plans with complete recipes."
            ).with_model("openai", "gpt-4o")
            
            # Create prompt
            preferences_text = ", ".join(request.dietary_preferences) if request.dietary_preferences else "no specific preferences"
            allergies_text = ", ".join(request.allergies) if request.allergies else "no allergies"
            
            prompt = f"""
Create a {request.days}-day meal plan for {request.people} people with the following requirements:

Dietary Preferences: {preferences_text}
Allergies to avoid: {allergies_text}
Cuisine preference: {request.cuisine_preference or 'any'}
Budget range: {request.budget_range or 'medium'}
Cooking time preference: {request.cooking_time or 'medium'}

For each day, provide breakfast, lunch, and dinner recipes. Each recipe should include:
- Recipe name
- Complete ingredient list with quantities
- Step-by-step cooking instructions
- Prep time and cook time
- Number of servings
- Difficulty level (easy/medium/hard)
- Cuisine type

Format the response as a JSON object with this structure:
{{
  "day_1": [
    {{
      "name": "Recipe Name",
      "ingredients": ["ingredient 1", "ingredient 2"],
      "instructions": ["step 1", "step 2"],
      "prep_time": "15 minutes",
      "cook_time": "30 minutes",
      "servings": 2,
      "difficulty": "easy",
      "cuisine_type": "Italian"
    }}
  ],
  "day_2": [...],
  ...
}}

Make sure recipes are varied, nutritionally balanced, and follow the specified dietary restrictions.
"""
            
            user_message = UserMessage(text=prompt)
            response = await chat.send_message(user_message)
            
            # Parse JSON response
            try:
                # Clean response and extract JSON
                response_text = response.strip()
                if response_text.startswith('```json'):
                    response_text = response_text[7:]
                if response_text.endswith('```'):
                    response_text = response_text[:-3]
                
                meal_plan_data = json.loads(response_text)
                
                # Convert to Recipe objects
                recipes = {}
                for day, day_recipes in meal_plan_data.items():
                    recipes[day] = [Recipe(**recipe) for recipe in day_recipes]
                
                return recipes
            except json.JSONDecodeError as e:
                logging.error(f"Failed to parse AI response as JSON: {e}")
                raise HTTPException(status_code=500, detail="Failed to generate meal plan")
                
        except Exception as e:
            logging.error(f"AI meal plan generation error: {e}")
            raise HTTPException(status_code=500, detail="Failed to generate meal plan")
    
    async def generate_grocery_list(self, recipes: Dict[str, List[Recipe]]) -> List[GroceryListItem]:
        """Generate grocery list from recipes"""
        try:
            # Collect all ingredients
            all_ingredients = []
            for day_recipes in recipes.values():
                for recipe in day_recipes:
                    all_ingredients.extend(recipe.ingredients)
            
            # Create prompt for grocery list organization
            ingredients_text = "\n".join([f"- {ingredient}" for ingredient in all_ingredients])
            
            prompt = f"""
Organize these ingredients into a consolidated grocery shopping list:

{ingredients_text}

Combine similar ingredients, calculate total quantities needed, and categorize them. 
Return a JSON array with this structure:
[
  {{
    "ingredient": "ingredient name with total quantity",
    "quantity": "2 lbs" or "3 cups" etc,
    "category": "produce" or "dairy" or "meat" or "pantry" etc,
    "estimated_price": 4.99
  }}
]

Make sure to:
1. Combine duplicate ingredients (e.g., "2 onions" + "1 onion" = "3 onions")
2. Use appropriate categories: produce, dairy, meat, seafood, pantry, frozen, bakery, etc.
3. Provide realistic price estimates in USD
4. Keep ingredient names clear and specific
"""
            
            chat = LlmChat(
                api_key=self.api_key,
                session_id=str(uuid.uuid4()),
                system_message="You are a grocery shopping expert. Help organize ingredients into efficient shopping lists."
            ).with_model("openai", "gpt-4o")
            
            user_message = UserMessage(text=prompt)
            response = await chat.send_message(user_message)
            
            # Parse JSON response
            try:
                response_text = response.strip()
                if response_text.startswith('```json'):
                    response_text = response_text[7:]
                if response_text.endswith('```'):
                    response_text = response_text[:-3]
                
                grocery_data = json.loads(response_text)
                return [GroceryListItem(**item) for item in grocery_data]
                
            except json.JSONDecodeError as e:
                logging.error(f"Failed to parse grocery list response: {e}")
                # Fallback: simple ingredient list
                unique_ingredients = list(set(all_ingredients))
                return [GroceryListItem(
                    ingredient=ingredient,
                    quantity="as needed",
                    category="other"
                ) for ingredient in unique_ingredients[:20]]  # Limit to 20 items
                
        except Exception as e:
            logging.error(f"Grocery list generation error: {e}")
            raise HTTPException(status_code=500, detail="Failed to generate grocery list")

# YouTube Service
class YouTubeService:
    def __init__(self):
        self.api_key = os.environ.get('YOUTUBE_API_KEY')
        self.base_url = "https://www.googleapis.com/youtube/v3"
    
    async def search_recipe_videos(self, recipe_name: str, max_results: int = 3) -> List[VideoRecipe]:
        """Search for recipe videos on YouTube"""
        if not self.api_key:
            # Return empty list if no API key configured
            return []
            
        try:
            async with httpx.AsyncClient() as client:
                params = {
                    'part': 'snippet',
                    'q': f"{recipe_name} recipe cooking",
                    'type': 'video',
                    'maxResults': max_results,
                    'key': self.api_key,
                    'relevanceLanguage': 'en',
                    'safeSearch': 'strict'
                }
                
                response = await client.get(f"{self.base_url}/search", params=params)
                response.raise_for_status()
                
                data = response.json()
                videos = []
                
                for item in data.get('items', []):
                    video = VideoRecipe(
                        title=item['snippet']['title'],
                        video_id=item['id']['videoId'],
                        thumbnail_url=item['snippet']['thumbnails']['medium']['url'],
                        duration="Unknown",  # Would need additional API call
                        channel_name=item['snippet']['channelTitle'],
                        description=item['snippet']['description'][:200] + "...",
                        url=f"https://www.youtube.com/watch?v={item['id']['videoId']}"
                    )
                    videos.append(video)
                
                return videos
                
        except Exception as e:
            logging.error(f"YouTube search error: {e}")
            return []

# Initialize services
ai_service = AIService()
youtube_service = YouTubeService()

# Routes
@api_router.get("/")
async def root():
    return {"message": "AI Meal Planner API", "version": "1.0.0"}

# Authentication routes
@api_router.post("/auth/session")
async def create_session(session_data: dict):
    """Create user session from Google OAuth"""
    try:
        # Extract user data from session
        user_data = {
            "id": session_data.get("id"),
            "email": session_data.get("email"),
            "name": session_data.get("name"),
            "picture": session_data.get("picture")
        }
        
        # Check if user exists
        existing_user = await db.users.find_one({"email": user_data["email"]}, {"_id": 0})
        if not existing_user:
            # Create new user
            user = User(**user_data)
            await db.users.insert_one(user.model_dump())
        else:
            user = User(**existing_user)
        
        # Create session
        session_token = session_data.get("session_token")
        expires_at = datetime.now(timezone.utc) + timedelta(days=7)
        
        session = UserSession(
            user_id=user.id,
            session_token=session_token,
            expires_at=expires_at
        )
        
        await db.user_sessions.insert_one(session.model_dump())
        
        return {"user": user, "session_token": session_token}
        
    except Exception as e:
        logging.error(f"Session creation error: {e}")
        raise HTTPException(status_code=400, detail="Failed to create session")

@api_router.get("/auth/me")
async def get_current_user_info(current_user: User = Depends(require_auth)):
    return current_user

@api_router.post("/auth/logout")
async def logout(credentials: HTTPAuthorizationCredentials = Depends(security_scheme)):
    if credentials:
        await db.user_sessions.delete_one({"session_token": credentials.credentials})
    return {"message": "Logged out successfully"}

# Meal planning routes
@api_router.post("/meal-plans", response_model=MealPlan)
async def create_meal_plan(
    request: MealPlanRequest,
    current_user: User = Depends(require_auth)
):
    """Generate a new meal plan"""
    try:
        # Generate recipes using AI
        recipes = await ai_service.generate_meal_plan(request)
        
        # Generate grocery list
        grocery_items = await ai_service.generate_grocery_list(recipes)
        grocery_list = [f"{item.ingredient} ({item.category})" for item in grocery_items]
        
        # Create meal plan
        meal_plan = MealPlan(
            user_id=current_user.id,
            title=f"{request.days}-Day Meal Plan",
            days=request.days,
            people=request.people,
            recipes=recipes,
            grocery_list=grocery_list,
            preferences=request
        )
        
        # Save to database
        meal_plan_dict = meal_plan.model_dump()
        meal_plan_dict['created_at'] = meal_plan_dict['created_at'].isoformat()
        meal_plan_dict['preferences'] = meal_plan_dict['preferences']  # Keep as dict
        
        await db.meal_plans.insert_one(meal_plan_dict)
        
        return meal_plan
        
    except Exception as e:
        logging.error(f"Meal plan creation error: {e}")
        raise HTTPException(status_code=500, detail="Failed to create meal plan")

@api_router.get("/meal-plans", response_model=List[MealPlan])
async def get_user_meal_plans(current_user: User = Depends(require_auth)):
    """Get user's meal plans"""
    try:
        meal_plans = await db.meal_plans.find(
            {"user_id": current_user.id}, 
            {"_id": 0}
        ).sort("created_at", -1).to_list(20)
        
        # Convert datetime strings back to datetime objects
        for plan in meal_plans:
            if isinstance(plan['created_at'], str):
                plan['created_at'] = datetime.fromisoformat(plan['created_at'])
        
        return [MealPlan(**plan) for plan in meal_plans]
        
    except Exception as e:
        logging.error(f"Meal plans retrieval error: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve meal plans")

@api_router.get("/meal-plans/{meal_plan_id}", response_model=MealPlan)
async def get_meal_plan(
    meal_plan_id: str,
    current_user: User = Depends(require_auth)
):
    """Get specific meal plan"""
    try:
        meal_plan = await db.meal_plans.find_one(
            {"id": meal_plan_id, "user_id": current_user.id},
            {"_id": 0}
        )
        
        if not meal_plan:
            raise HTTPException(status_code=404, detail="Meal plan not found")
        
        if isinstance(meal_plan['created_at'], str):
            meal_plan['created_at'] = datetime.fromisoformat(meal_plan['created_at'])
            
        return MealPlan(**meal_plan)
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Meal plan retrieval error: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve meal plan")

# Recipe video routes
@api_router.get("/recipes/{recipe_name}/videos", response_model=List[VideoRecipe])
async def get_recipe_videos(
    recipe_name: str,
    current_user: User = Depends(require_auth)
):
    """Get video recipes for a specific recipe"""
    try:
        videos = await youtube_service.search_recipe_videos(recipe_name)
        return videos
    except Exception as e:
        logging.error(f"Recipe video search error: {e}")
        return []

# Grocery list routes
@api_router.get("/meal-plans/{meal_plan_id}/grocery-list", response_model=List[GroceryListItem])
async def get_detailed_grocery_list(
    meal_plan_id: str,
    current_user: User = Depends(require_auth)
):
    """Get detailed grocery list for meal plan"""
    try:
        meal_plan = await db.meal_plans.find_one(
            {"id": meal_plan_id, "user_id": current_user.id},
            {"_id": 0}
        )
        
        if not meal_plan:
            raise HTTPException(status_code=404, detail="Meal plan not found")
        
        # Convert recipes back to Recipe objects
        recipes = {}
        for day, day_recipes in meal_plan['recipes'].items():
            recipes[day] = [Recipe(**recipe) for recipe in day_recipes]
        
        # Generate detailed grocery list
        grocery_items = await ai_service.generate_grocery_list(recipes)
        return grocery_items
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Grocery list retrieval error: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve grocery list")

# Health check
@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
