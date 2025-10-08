import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../App';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { 
  ChefHat, 
  Plus, 
  Calendar, 
  Users, 
  Clock, 
  ShoppingCart, 
  LogOut, 
  Sparkles,
  Video,
  Heart,
  Settings,
  Trash2
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [mealPlans, setMealPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const navigate = useNavigate();

  // Form state for meal plan creation
  const [formData, setFormData] = useState({
    dietary_preferences: [],
    allergies: [],
    cuisine_preference: '',
    days: 7,
    people: 2,
    budget_range: 'medium',
    cooking_time: 'medium'
  });

  const dietaryOptions = [
    'vegetarian', 'vegan', 'gluten-free', 'dairy-free', 'keto', 
    'paleo', 'low-carb', 'mediterranean', 'pescatarian', 'halal'
  ];

  const allergyOptions = [
    'nuts', 'peanuts', 'dairy', 'eggs', 'soy', 'wheat', 'shellfish', 
    'fish', 'sesame', 'sulfites'
  ];

  const cuisineOptions = [
    'Italian', 'Mexican', 'Asian', 'Indian', 'Mediterranean', 'American', 
    'French', 'Thai', 'Japanese', 'Greek', 'Middle Eastern'
  ];

  useEffect(() => {
    fetchMealPlans();
  }, []);

  const fetchMealPlans = async () => {
    try {
      const response = await axios.get(`${API}/meal-plans`);
      setMealPlans(response.data);
    } catch (error) {
      console.error('Error fetching meal plans:', error);
      toast.error('Failed to load meal plans');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMealPlan = async () => {
    if (formData.dietary_preferences.length === 0) {
      toast.error('Please select at least one dietary preference');
      return;
    }

    setCreating(true);
    try {
      const response = await axios.post(`${API}/meal-plans`, formData);
      toast.success('Meal plan created successfully!');
      setMealPlans([response.data, ...mealPlans]);
      setShowCreateDialog(false);
      // Reset form
      setFormData({
        dietary_preferences: [],
        allergies: [],
        cuisine_preference: '',
        days: 7,
        people: 2,
        budget_range: 'medium',
        cooking_time: 'medium'
      });
    } catch (error) {
      console.error('Error creating meal plan:', error);
      toast.error('Failed to create meal plan. Please try again.');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteMealPlan = async (mealPlanId) => {
    try {
      // In a real app, this would be a DELETE request
      setMealPlans(mealPlans.filter(plan => plan.id !== mealPlanId));
      toast.success('Meal plan deleted');
    } catch (error) {
      console.error('Error deleting meal plan:', error);
      toast.error('Failed to delete meal plan');
    }
  };

  const handleCheckboxChange = (value, field) => {
    setFormData(prev => {
      const currentValues = prev[field];
      const newValues = currentValues.includes(value)
        ? currentValues.filter(item => item !== value)
        : [...currentValues, value];
      return { ...prev, [field]: newValues };
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-emerald-700 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Header */}
      <header className="glass sticky top-0 z-40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <ChefHat className="h-8 w-8 text-emerald-600" />
            <span className="text-2xl font-display font-bold gradient-text">MealGenius</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-gray-900">Welcome back,</p>
              <p className="text-sm text-gray-600">{user?.name}</p>
            </div>
            <Avatar className="h-10 w-10">
              <AvatarImage src={user?.picture} alt={user?.name} />
              <AvatarFallback className="bg-emerald-100 text-emerald-700">
                {user?.name?.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={logout}
              className="text-gray-600 hover:text-gray-900"
              data-testid="logout-button"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-display font-bold text-gray-900 mb-2">
            Your Meal Planning Hub
          </h1>
          <p className="text-gray-600 text-lg">
            Create personalized meal plans, generate grocery lists, and discover new recipes
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Meal Plans</p>
                  <p className="text-2xl font-bold text-gray-900">{mealPlans.length}</p>
                </div>
                <Calendar className="h-8 w-8 text-emerald-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Recipes Discovered</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {mealPlans.reduce((total, plan) => {
                      return total + Object.values(plan.recipes).flat().length;
                    }, 0)}
                  </p>
                </div>
                <ChefHat className="h-8 w-8 text-teal-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Grocery Lists</p>
                  <p className="text-2xl font-bold text-gray-900">{mealPlans.length}</p>
                </div>
                <ShoppingCart className="h-8 w-8 text-cyan-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Create New Meal Plan */}
        <div className="mb-8">
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button 
                size="lg" 
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 text-lg rounded-full font-semibold transition-all duration-200 hover:scale-105 hover-lift"
                data-testid="create-meal-plan-button"
              >
                <Plus className="h-5 w-5 mr-2" />
                Create New Meal Plan
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-2xl font-display font-bold gradient-text">
                  Create Your Perfect Meal Plan
                </DialogTitle>
                <DialogDescription>
                  Tell us about your preferences and we'll create a personalized meal plan just for you.
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-6 mt-6">
                {/* Dietary Preferences */}
                <div>
                  <Label className="text-base font-semibold mb-3 block">Dietary Preferences *</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {dietaryOptions.map(option => (
                      <div key={option} className="flex items-center space-x-2">
                        <Checkbox
                          id={option}
                          checked={formData.dietary_preferences.includes(option)}
                          onCheckedChange={() => handleCheckboxChange(option, 'dietary_preferences')}
                        />
                        <Label htmlFor={option} className="text-sm capitalize cursor-pointer">
                          {option}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Allergies */}
                <div>
                  <Label className="text-base font-semibold mb-3 block">Allergies & Restrictions</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {allergyOptions.map(option => (
                      <div key={option} className="flex items-center space-x-2">
                        <Checkbox
                          id={`allergy-${option}`}
                          checked={formData.allergies.includes(option)}
                          onCheckedChange={() => handleCheckboxChange(option, 'allergies')}
                        />
                        <Label htmlFor={`allergy-${option}`} className="text-sm capitalize cursor-pointer">
                          {option}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cuisine Preference */}
                <div>
                  <Label htmlFor="cuisine" className="text-base font-semibold mb-3 block">Cuisine Preference</Label>
                  <Select value={formData.cuisine_preference} onValueChange={(value) => setFormData({...formData, cuisine_preference: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a cuisine style" />
                    </SelectTrigger>
                    <SelectContent>
                      {cuisineOptions.map(cuisine => (
                        <SelectItem key={cuisine} value={cuisine}>
                          {cuisine}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Days and People */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="days" className="text-base font-semibold mb-3 block">Number of Days</Label>
                    <Select value={formData.days.toString()} onValueChange={(value) => setFormData({...formData, days: parseInt(value)})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[3, 5, 7, 14].map(days => (
                          <SelectItem key={days} value={days.toString()}>
                            {days} days
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="people" className="text-base font-semibold mb-3 block">Number of People</Label>
                    <Select value={formData.people.toString()} onValueChange={(value) => setFormData({...formData, people: parseInt(value)})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5, 6, 8].map(people => (
                          <SelectItem key={people} value={people.toString()}>
                            {people} {people === 1 ? 'person' : 'people'}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Budget and Cooking Time */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-base font-semibold mb-3 block">Budget Range</Label>
                    <Select value={formData.budget_range} onValueChange={(value) => setFormData({...formData, budget_range: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low ($)</SelectItem>
                        <SelectItem value="medium">Medium ($$)</SelectItem>
                        <SelectItem value="high">High ($$$)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label className="text-base font-semibold mb-3 block">Cooking Time</Label>
                    <Select value={formData.cooking_time} onValueChange={(value) => setFormData({...formData, cooking_time: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="quick">Quick (&lt; 30 min)</SelectItem>
                        <SelectItem value="medium">Medium (30-60 min)</SelectItem>
                        <SelectItem value="long">Long (60+ min)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-8 pt-6 border-t">
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleCreateMealPlan} 
                  disabled={creating || formData.dietary_preferences.length === 0}
                  className="bg-emerald-600 hover:bg-emerald-700"
                  data-testid="generate-meal-plan-button"
                >
                  {creating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Generate Meal Plan
                    </>
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Meal Plans Grid */}
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-display font-bold text-gray-900">Your Meal Plans</h2>
          </div>
          
          {mealPlans.length === 0 ? (
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-md">
              <CardContent className="pt-12 pb-12 text-center">
                <ChefHat className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">No meal plans yet</h3>
                <p className="text-gray-500 mb-6">Create your first AI-powered meal plan to get started!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mealPlans.map((plan, index) => (
                <Card 
                  key={plan.id} 
                  className="hover-lift stagger-animation bg-white/80 backdrop-blur-sm border-0 shadow-md cursor-pointer group"
                  onClick={() => navigate(`/meal-plan/${plan.id}`)}
                  data-testid={`meal-plan-card-${index}`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg font-semibold text-gray-900 group-hover:text-emerald-600 transition-colors">
                        {plan.title}
                      </CardTitle>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteMealPlan(plan.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-sm text-gray-500">Created {formatDate(plan.created_at)}</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {plan.preferences.dietary_preferences.slice(0, 3).map((pref) => (
                        <Badge key={pref} variant="secondary" className="text-xs">
                          {pref}
                        </Badge>
                      ))}
                      {plan.preferences.dietary_preferences.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{plan.preferences.dietary_preferences.length - 3} more
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>{plan.days} days</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users className="h-4 w-4" />
                        <span>{plan.people} people</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <ChefHat className="h-4 w-4" />
                        <span>{Object.values(plan.recipes).flat().length} recipes</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                      <span className="text-sm text-gray-500">
                        {plan.grocery_list.length} grocery items
                      </span>
                      <Button size="sm" variant="ghost" className="text-emerald-600 hover:text-emerald-700">
                        View Plan →
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
