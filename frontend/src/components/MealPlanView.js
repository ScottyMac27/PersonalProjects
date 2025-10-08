import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../App';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { 
  ArrowLeft, 
  Clock, 
  Users, 
  ChefHat, 
  ShoppingCart, 
  Video, 
  ExternalLink,
  Star,
  DollarSign,
  Package,
  Utensils,
  Heart,
  Share,
  Download
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MealPlanView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [mealPlan, setMealPlan] = useState(null);
  const [groceryList, setGroceryList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingGroceries, setLoadingGroceries] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [recipeVideos, setRecipeVideos] = useState({});
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchMealPlan();
  }, [id]);

  const fetchMealPlan = async () => {
    try {
      const response = await axios.get(`${API}/meal-plans/${id}`);
      setMealPlan(response.data);
    } catch (error) {
      console.error('Error fetching meal plan:', error);
      toast.error('Failed to load meal plan');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const fetchDetailedGroceryList = async () => {
    if (groceryList.length > 0) return; // Already loaded
    
    setLoadingGroceries(true);
    try {
      const response = await axios.get(`${API}/meal-plans/${id}/grocery-list`);
      setGroceryList(response.data);
    } catch (error) {
      console.error('Error fetching grocery list:', error);
      toast.error('Failed to load detailed grocery list');
    } finally {
      setLoadingGroceries(false);
    }
  };

  const fetchRecipeVideos = async (recipeName) => {
    if (recipeVideos[recipeName]) return; // Already loaded
    
    try {
      const response = await axios.get(`${API}/recipes/${encodeURIComponent(recipeName)}/videos`);
      setRecipeVideos(prev => ({ ...prev, [recipeName]: response.data }));
    } catch (error) {
      console.error('Error fetching recipe videos:', error);
      // Don't show error toast for videos, it's optional
    }
  };

  const handleRecipeClick = (recipe) => {
    setSelectedRecipe(recipe);
    fetchRecipeVideos(recipe.name);
  };

  const getRecipesByDay = () => {
    if (!mealPlan) return [];
    
    return Object.entries(mealPlan.recipes).map(([day, recipes]) => ({
      day: day.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
      recipes
    }));
  };

  const getTotalRecipes = () => {
    if (!mealPlan) return 0;
    return Object.values(mealPlan.recipes).flat().length;
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'hard':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'produce':
        return '🥬';
      case 'dairy':
        return '🥛';
      case 'meat':
        return '🥩';
      case 'seafood':
        return '🐟';
      case 'pantry':
        return '🏪';
      case 'frozen':
        return '🧊';
      case 'bakery':
        return '🍞';
      default:
        return '🛒';
    }
  };

  const handleGroceryOrder = () => {
    toast.success('Grocery ordering feature coming soon! For now, you can use the list to shop manually.');
  };

  const handleShareMealPlan = () => {
    if (navigator.share) {
      navigator.share({
        title: mealPlan.title,
        text: `Check out my ${mealPlan.days}-day meal plan!`,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Meal plan link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-emerald-700 font-medium">Loading meal plan...</p>
        </div>
      </div>
    );
  }

  if (!mealPlan) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Header */}
      <header className="glass sticky top-0 z-40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/dashboard')}
              className="hover:bg-emerald-100"
              data-testid="back-button"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-xl font-display font-bold text-gray-900">{mealPlan.title}</h1>
              <p className="text-sm text-gray-600">{mealPlan.days} days • {mealPlan.people} people</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={handleShareMealPlan}>
              <Share className="h-4 w-4 mr-2" />
              Share
            </Button>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
            <CardContent className="pt-4 pb-4 text-center">
              <ChefHat className="h-6 w-6 text-emerald-600 mx-auto mb-2" />
              <p className="text-lg font-bold text-gray-900">{getTotalRecipes()}</p>
              <p className="text-xs text-gray-600">Recipes</p>
            </CardContent>
          </Card>
          
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
            <CardContent className="pt-4 pb-4 text-center">
              <Users className="h-6 w-6 text-teal-600 mx-auto mb-2" />
              <p className="text-lg font-bold text-gray-900">{mealPlan.people}</p>
              <p className="text-xs text-gray-600">People</p>
            </CardContent>
          </Card>
          
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
            <CardContent className="pt-4 pb-4 text-center">
              <ShoppingCart className="h-6 w-6 text-cyan-600 mx-auto mb-2" />
              <p className="text-lg font-bold text-gray-900">{mealPlan.grocery_list.length}</p>
              <p className="text-xs text-gray-600">Grocery Items</p>
            </CardContent>
          </Card>
          
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
            <CardContent className="pt-4 pb-4 text-center">
              <Heart className="h-6 w-6 text-rose-600 mx-auto mb-2" />
              <p className="text-lg font-bold text-gray-900">{mealPlan.preferences.dietary_preferences.length}</p>
              <p className="text-xs text-gray-600">Dietary Prefs</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-white/80 backdrop-blur-sm">
            <TabsTrigger value="overview" className="data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-700">
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="grocery" 
              className="data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-700"
              onClick={fetchDetailedGroceryList}
            >
              Grocery List
            </TabsTrigger>
            <TabsTrigger value="preferences" className="data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-700">
              Preferences
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {getRecipesByDay().map((dayData, dayIndex) => (
              <Card key={dayData.day} className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
                <CardHeader>
                  <CardTitle className="text-xl font-display font-bold text-gray-900 flex items-center">
                    <span className="bg-emerald-100 text-emerald-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold mr-3">
                      {dayIndex + 1}
                    </span>
                    {dayData.day}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {dayData.recipes.map((recipe, recipeIndex) => {
                      const mealType = recipeIndex === 0 ? 'Breakfast' : recipeIndex === 1 ? 'Lunch' : 'Dinner';
                      return (
                        <Card 
                          key={recipeIndex} 
                          className="hover-lift cursor-pointer border border-gray-200 hover:border-emerald-200 transition-all duration-200"
                          onClick={() => handleRecipeClick(recipe)}
                          data-testid={`recipe-card-${recipe.name.replace(/\s+/g, '-').toLowerCase()}`}
                        >
                          <CardHeader className="pb-3">
                            <div className="flex justify-between items-start mb-2">
                              <Badge variant="outline" className="text-xs">
                                {mealType}
                              </Badge>
                              <Badge className={`text-xs ${getDifficultyColor(recipe.difficulty)}`}>
                                {recipe.difficulty || 'Medium'}
                              </Badge>
                            </div>
                            <CardTitle className="text-base font-semibold text-gray-900 leading-tight">
                              {recipe.name}
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="pt-0">
                            <div className="flex items-center justify-between text-xs text-gray-600 mb-3">
                              <div className="flex items-center space-x-1">
                                <Clock className="h-3 w-3" />
                                <span>{recipe.prep_time}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Utensils className="h-3 w-3" />
                                <span>{recipe.servings} servings</span>
                              </div>
                            </div>
                            <p className="text-xs text-gray-500 line-clamp-2">
                              {recipe.cuisine_type && `${recipe.cuisine_type} • `}
                              {recipe.ingredients.slice(0, 3).join(', ')}
                              {recipe.ingredients.length > 3 && '...'}
                            </p>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Grocery List Tab */}
          <TabsContent value="grocery" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="text-xl font-display font-bold text-gray-900">
                    Smart Grocery List
                  </CardTitle>
                  <div className="space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={handleGroceryOrder}
                      data-testid="order-groceries-button"
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Order Groceries
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Export List
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {loadingGroceries ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading detailed grocery list...</p>
                  </div>
                ) : groceryList.length > 0 ? (
                  <div className="space-y-4">
                    {/* Group by category */}
                    {Object.entries(
                      groceryList.reduce((groups, item) => {
                        const category = item.category || 'other';
                        if (!groups[category]) groups[category] = [];
                        groups[category].push(item);
                        return groups;
                      }, {})
                    ).map(([category, items]) => (
                      <div key={category}>
                        <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center capitalize">
                          <span className="mr-2 text-xl">{getCategoryIcon(category)}</span>
                          {category}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
                          {items.map((item, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div>
                                <p className="font-medium text-gray-900">{item.ingredient}</p>
                                <p className="text-sm text-gray-600">{item.quantity}</p>
                              </div>
                              {item.estimated_price && (
                                <div className="text-right">
                                  <p className="text-sm font-medium text-gray-900">
                                    ${item.estimated_price.toFixed(2)}
                                  </p>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                    
                    {/* Total estimate */}
                    {groceryList.some(item => item.estimated_price) && (
                      <div className="border-t pt-4">
                        <div className="flex justify-between items-center text-lg font-semibold">
                          <span>Estimated Total:</span>
                          <span className="text-emerald-600">
                            ${groceryList.reduce((total, item) => total + (item.estimated_price || 0), 0).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {mealPlan.grocery_list.map((item, index) => (
                      <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg">
                        <div className="mr-3">
                          <Package className="h-5 w-5 text-gray-400" />
                        </div>
                        <span className="text-gray-900">{item}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Preferences Tab */}
          <TabsContent value="preferences" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-gray-900">Dietary Preferences</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {mealPlan.preferences.dietary_preferences.map((pref) => (
                      <Badge key={pref} className="bg-emerald-100 text-emerald-800">
                        {pref}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-gray-900">Allergies & Restrictions</CardTitle>
                </CardHeader>
                <CardContent>
                  {mealPlan.preferences.allergies.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {mealPlan.preferences.allergies.map((allergy) => (
                        <Badge key={allergy} variant="destructive">
                          {allergy}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No allergies specified</p>
                  )}
                </CardContent>
              </Card>
              
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-gray-900">Meal Plan Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Cuisine Preference:</span>
                    <span className="font-medium">{mealPlan.preferences.cuisine_preference || 'Any'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Budget Range:</span>
                    <span className="font-medium capitalize">{mealPlan.preferences.budget_range}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Cooking Time:</span>
                    <span className="font-medium capitalize">{mealPlan.preferences.cooking_time}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Created:</span>
                    <span className="font-medium">
                      {new Date(mealPlan.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Recipe Detail Dialog */}
      <Dialog open={!!selectedRecipe} onOpenChange={() => setSelectedRecipe(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedRecipe && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl font-display font-bold gradient-text">
                  {selectedRecipe.name}
                </DialogTitle>
                <DialogDescription className="flex items-center space-x-4 text-base">
                  <Badge className={getDifficultyColor(selectedRecipe.difficulty)}>
                    {selectedRecipe.difficulty || 'Medium'}
                  </Badge>
                  {selectedRecipe.cuisine_type && (
                    <Badge variant="outline">{selectedRecipe.cuisine_type}</Badge>
                  )}
                  <div className="flex items-center space-x-1 text-gray-600">
                    <Clock className="h-4 w-4" />
                    <span>{selectedRecipe.prep_time} + {selectedRecipe.cook_time}</span>
                  </div>
                  <div className="flex items-center space-x-1 text-gray-600">
                    <Users className="h-4 w-4" />
                    <span>{selectedRecipe.servings} servings</span>
                  </div>
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-6 mt-6">
                {/* Video Recipes */}
                {recipeVideos[selectedRecipe.name] && recipeVideos[selectedRecipe.name].length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                      <Video className="h-5 w-5 mr-2 text-emerald-600" />
                      Recipe Videos
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {recipeVideos[selectedRecipe.name].slice(0, 2).map((video, index) => (
                        <Card key={index} className="hover-lift cursor-pointer" onClick={() => window.open(video.url, '_blank')}>
                          <CardContent className="p-4">
                            <div className="flex space-x-3">
                              <img 
                                src={video.thumbnail_url} 
                                alt={video.title}
                                className="w-20 h-15 object-cover rounded"
                              />
                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-sm text-gray-900 line-clamp-2 mb-1">
                                  {video.title}
                                </h4>
                                <p className="text-xs text-gray-600 mb-1">{video.channel_name}</p>
                                <div className="flex items-center space-x-2">
                                  <ExternalLink className="h-3 w-3 text-gray-400" />
                                  <span className="text-xs text-gray-500">Watch on YouTube</span>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Ingredients */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Ingredients</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {selectedRecipe.ingredients.map((ingredient, index) => (
                      <div key={index} className="flex items-center p-2 bg-gray-50 rounded">
                        <span className="text-gray-900">{ingredient}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Instructions */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Instructions</h3>
                  <div className="space-y-3">
                    {selectedRecipe.instructions.map((instruction, index) => (
                      <div key={index} className="flex space-x-3">
                        <span className="flex-shrink-0 w-6 h-6 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </span>
                        <p className="text-gray-700 leading-relaxed">{instruction}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MealPlanView;
