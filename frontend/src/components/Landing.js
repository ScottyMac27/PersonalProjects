import React, { useContext } from 'react';
import { AuthContext } from '../App';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChefHat, ShoppingCart, Video, Sparkles, Clock, Users, Heart, Star } from 'lucide-react';

const Landing = () => {
  const { login } = useContext(AuthContext);

  const features = [
    {
      icon: <Sparkles className="h-8 w-8 text-emerald-600" />,
      title: "AI-Powered Meal Planning",
      description: "Get personalized meal plans tailored to your dietary preferences, allergies, and cooking time."
    },
    {
      icon: <ShoppingCart className="h-8 w-8 text-teal-600" />,
      title: "Smart Grocery Ordering",
      description: "Automatically generate grocery lists and order ingredients from your favorite stores."
    },
    {
      icon: <Video className="h-8 w-8 text-cyan-600" />,
      title: "Video Recipe Library",
      description: "Access thousands of cooking videos and AI-generated step-by-step instructions."
    },
    {
      icon: <Clock className="h-8 w-8 text-emerald-500" />,
      title: "Time-Saving Automation",
      description: "Save hours each week with automated meal planning and grocery list generation."
    },
    {
      icon: <Users className="h-8 w-8 text-teal-500" />,
      title: "Family-Friendly Planning",
      description: "Create meal plans for any family size with proper portion calculations."
    },
    {
      icon: <Heart className="h-8 w-8 text-rose-500" />,
      title: "Health & Nutrition Focus",
      description: "Get balanced, nutritious meals that fit your health goals and dietary restrictions."
    }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Busy Mom of 3",
      content: "This app has revolutionized our family meals! I save 3+ hours every week on meal planning.",
      rating: 5
    },
    {
      name: "Mike Chen",
      role: "Working Professional",
      content: "Perfect for my hectic schedule. Healthy meals planned and groceries ordered automatically.",
      rating: 5
    },
    {
      name: "Emma Rodriguez",
      role: "Fitness Enthusiast",
      content: "Love how it handles my dietary restrictions while keeping meals exciting and varied.",
      rating: 5
    }
  ];

  const steps = [
    {
      number: "01",
      title: "Set Your Preferences",
      description: "Tell us about your dietary needs, allergies, and cooking preferences."
    },
    {
      number: "02",
      title: "Get Your Meal Plan",
      description: "Receive a personalized weekly meal plan with detailed recipes."
    },
    {
      number: "03",
      title: "Order Groceries",
      description: "Review your smart grocery list and order ingredients with one click."
    },
    {
      number: "04",
      title: "Cook & Enjoy",
      description: "Follow video tutorials and enjoy delicious, healthy meals."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Navigation */}
      <nav className="glass sticky top-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <ChefHat className="h-8 w-8 text-emerald-600" />
            <span className="text-2xl font-display font-bold gradient-text">MealGenius</span>
          </div>
          <Button 
            onClick={login}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-full font-medium transition-all duration-200 hover:scale-105"
            data-testid="login-button"
          >
            Get Started Free
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-6 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 fade-in">
            <h1 className="text-5xl md:text-7xl font-display font-bold text-gray-900 mb-6 leading-tight">
              Your Personal
              <span className="block gradient-text">AI Chef & Shopper</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              Transform your weekly meal planning with AI-powered recipes, smart grocery ordering, 
              and video cooking guides—all tailored to your taste and lifestyle.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12 fade-in">
            <Button 
              size="lg" 
              onClick={login}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 text-lg rounded-full font-semibold transition-all duration-200 hover:scale-105 hover-lift"
              data-testid="hero-cta-button"
            >
              Start Planning Meals →
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="border-2 border-emerald-600 text-emerald-600 hover:bg-emerald-50 px-8 py-4 text-lg rounded-full font-semibold transition-all duration-200"
            >
              Watch Demo
            </Button>
          </div>
          
          {/* Hero Stats */}
          <div className="flex justify-center space-x-8 text-center mb-16 fade-in">
            <div>
              <div className="text-3xl font-bold text-emerald-600">10k+</div>
              <div className="text-gray-600">Meal Plans Created</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-teal-600">50k+</div>
              <div className="text-gray-600">Groceries Ordered</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-cyan-600">25k+</div>
              <div className="text-gray-600">Recipe Videos</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-6 py-20 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-4">
              Everything You Need for
              <span className="block gradient-text">Perfect Meal Planning</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our AI-powered platform handles every aspect of meal planning, from recipe generation to grocery delivery.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="hover-lift stagger-animation border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                <CardHeader className="text-center pb-4">
                  <div className="mx-auto mb-4 p-3 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-full w-fit">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-xl font-semibold text-gray-900">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-center leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Get from hungry to happy in four simple steps
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="text-center stagger-animation">
                <div className="mx-auto mb-6 w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                  {step.number}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {step.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="px-6 py-20 bg-white/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-4">
              Loved by Thousands
            </h2>
            <p className="text-xl text-gray-600">
              See what our community is saying about MealGenius
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="hover-lift stagger-animation border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                <CardContent className="pt-6">
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-gray-600 mb-6 italic leading-relaxed">
                    "{testimonial.content}"
                  </p>
                  <div>
                    <div className="font-semibold text-gray-900">
                      {testimonial.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {testimonial.role}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-20 bg-gradient-to-br from-emerald-600 to-teal-600 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">
            Ready to Transform Your Kitchen?
          </h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Join thousands of families who've revolutionized their meal planning with AI. 
            Start your free meal plan today!
          </p>
          <Button 
            size="lg"
            onClick={login}
            className="bg-white text-emerald-600 hover:bg-gray-50 px-8 py-4 text-lg rounded-full font-semibold transition-all duration-200 hover:scale-105 hover-lift"
            data-testid="final-cta-button"
          >
            Get Your Free Meal Plan →
          </Button>
          <p className="text-sm mt-4 opacity-75">
            No credit card required • Free 7-day meal plan • Cancel anytime
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-12 bg-gray-900 text-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <ChefHat className="h-6 w-6 text-emerald-400" />
              <span className="text-xl font-display font-bold">MealGenius</span>
            </div>
            <div className="text-gray-400 text-sm">
              © 2024 MealGenius. Powered by AI. Made with ❤️ for food lovers.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
