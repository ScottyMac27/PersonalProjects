#!/usr/bin/env python3
"""
Test script to verify AI meal plan generation functionality
"""

import asyncio
import os
import sys
sys.path.append('/app/backend')

from server import ai_service, MealPlanRequest

async def test_meal_plan_generation():
    """Test AI meal plan generation"""
    print("🧪 Testing AI Meal Plan Generation...")
    
    # Create a simple meal plan request
    request = MealPlanRequest(
        dietary_preferences=["vegetarian"],
        allergies=["nuts"],
        cuisine_preference="Italian",
        days=3,
        people=2,
        budget_range="medium",
        cooking_time="medium"
    )
    
    try:
        print("📝 Generating meal plan...")
        recipes = await ai_service.generate_meal_plan(request)
        
        print("✅ Meal plan generated successfully!")
        print(f"📊 Generated {len(recipes)} days of recipes")
        
        # Check if we have recipes for each day
        for day, day_recipes in recipes.items():
            print(f"   {day}: {len(day_recipes)} meals")
            for i, recipe in enumerate(day_recipes):
                meal_type = ["Breakfast", "Lunch", "Dinner"][i] if i < 3 else f"Meal {i+1}"
                print(f"      {meal_type}: {recipe.name}")
        
        print("\n🥗 Testing grocery list generation...")
        grocery_items = await ai_service.generate_grocery_list(recipes)
        
        print(f"✅ Grocery list generated! {len(grocery_items)} items")
        for item in grocery_items[:5]:  # Show first 5 items
            print(f"   - {item.ingredient} ({item.category})")
        
        return True
        
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return False

if __name__ == "__main__":
    success = asyncio.run(test_meal_plan_generation())
    if success:
        print("\n🎉 All AI services working correctly!")
    else:
        print("\n💥 AI service test failed!")
        sys.exit(1)