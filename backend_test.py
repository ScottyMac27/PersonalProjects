import requests
import sys
import json
from datetime import datetime
import time

class MealPlannerAPITester:
    def __init__(self, base_url="https://meal-genius-64.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.session_token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.meal_plan_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}" if not endpoint.startswith('http') else endpoint
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
        
        if self.session_token:
            test_headers['Authorization'] = f'Bearer {self.session_token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            print(f"   Status: {response.status_code}")
            
            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict) and len(str(response_data)) < 500:
                        print(f"   Response: {response_data}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text[:200]}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test health endpoint"""
        return self.run_test("Health Check", "GET", "health", 200)

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root Endpoint", "GET", "", 200)

    def test_create_mock_session(self):
        """Create a mock session for testing"""
        print("\n🔍 Creating mock session for testing...")
        
        # Mock session data
        mock_session_data = {
            "id": f"test_user_{int(time.time())}",
            "email": f"test_{int(time.time())}@example.com",
            "name": "Test User",
            "picture": "https://example.com/avatar.jpg",
            "session_token": f"test_token_{int(time.time())}"
        }
        
        success, response = self.run_test(
            "Create Session",
            "POST",
            "auth/session",
            200,
            data=mock_session_data
        )
        
        if success and 'session_token' in response:
            self.session_token = response['session_token']
            self.user_id = response['user']['id']
            print(f"   Session created for user: {response['user']['name']}")
            return True
        return False

    def test_get_current_user(self):
        """Test getting current user info"""
        if not self.session_token:
            print("❌ No session token available")
            return False
            
        return self.run_test("Get Current User", "GET", "auth/me", 200)

    def test_create_meal_plan(self):
        """Test creating a meal plan"""
        if not self.session_token:
            print("❌ No session token available")
            return False
        
        meal_plan_request = {
            "dietary_preferences": ["vegetarian", "gluten-free"],
            "allergies": ["nuts"],
            "cuisine_preference": "Italian",
            "days": 3,
            "people": 2,
            "budget_range": "medium",
            "cooking_time": "medium"
        }
        
        print("   Creating meal plan (this may take 30-60 seconds due to AI generation)...")
        success, response = self.run_test(
            "Create Meal Plan",
            "POST",
            "meal-plans",
            201,
            data=meal_plan_request
        )
        
        if success and 'id' in response:
            self.meal_plan_id = response['id']
            print(f"   Meal plan created with ID: {self.meal_plan_id}")
            print(f"   Title: {response.get('title', 'N/A')}")
            print(f"   Recipes count: {len([r for day_recipes in response.get('recipes', {}).values() for r in day_recipes])}")
            return True
        return False

    def test_get_meal_plans(self):
        """Test getting user's meal plans"""
        if not self.session_token:
            print("❌ No session token available")
            return False
            
        success, response = self.run_test("Get Meal Plans", "GET", "meal-plans", 200)
        
        if success:
            print(f"   Found {len(response)} meal plans")
            return True
        return False

    def test_get_specific_meal_plan(self):
        """Test getting a specific meal plan"""
        if not self.session_token or not self.meal_plan_id:
            print("❌ No session token or meal plan ID available")
            return False
            
        success, response = self.run_test(
            "Get Specific Meal Plan",
            "GET",
            f"meal-plans/{self.meal_plan_id}",
            200
        )
        
        if success:
            print(f"   Retrieved meal plan: {response.get('title', 'N/A')}")
            return True
        return False

    def test_get_grocery_list(self):
        """Test getting detailed grocery list"""
        if not self.session_token or not self.meal_plan_id:
            print("❌ No session token or meal plan ID available")
            return False
            
        success, response = self.run_test(
            "Get Grocery List",
            "GET",
            f"meal-plans/{self.meal_plan_id}/grocery-list",
            200
        )
        
        if success:
            print(f"   Found {len(response)} grocery items")
            if response:
                print(f"   Sample item: {response[0].get('ingredient', 'N/A')}")
            return True
        return False

    def test_recipe_videos(self):
        """Test getting recipe videos"""
        if not self.session_token:
            print("❌ No session token available")
            return False
            
        # Test with a common recipe name
        recipe_name = "pasta"
        success, response = self.run_test(
            "Get Recipe Videos",
            "GET",
            f"recipes/{recipe_name}/videos",
            200
        )
        
        if success:
            print(f"   Found {len(response)} videos for '{recipe_name}'")
            if response:
                print(f"   Sample video: {response[0].get('title', 'N/A')}")
            return True
        return False

    def test_logout(self):
        """Test logout"""
        if not self.session_token:
            print("❌ No session token available")
            return False
            
        return self.run_test("Logout", "POST", "auth/logout", 200)

    def test_unauthorized_access(self):
        """Test accessing protected endpoints without auth"""
        # Temporarily remove token
        temp_token = self.session_token
        self.session_token = None
        
        success, _ = self.run_test(
            "Unauthorized Access Test",
            "GET",
            "meal-plans",
            401
        )
        
        # Restore token
        self.session_token = temp_token
        return success

def main():
    print("🚀 Starting AI Meal Planner API Tests")
    print("=" * 50)
    
    tester = MealPlannerAPITester()
    
    # Test sequence
    tests = [
        ("Health Check", tester.test_health_check),
        ("Root Endpoint", tester.test_root_endpoint),
        ("Unauthorized Access", tester.test_unauthorized_access),
        ("Create Mock Session", tester.test_create_mock_session),
        ("Get Current User", tester.test_get_current_user),
        ("Create Meal Plan", tester.test_create_meal_plan),
        ("Get Meal Plans", tester.test_get_meal_plans),
        ("Get Specific Meal Plan", tester.test_get_specific_meal_plan),
        ("Get Grocery List", tester.test_get_grocery_list),
        ("Get Recipe Videos", tester.test_recipe_videos),
        ("Logout", tester.test_logout),
    ]
    
    failed_tests = []
    
    for test_name, test_func in tests:
        try:
            if not test_func():
                failed_tests.append(test_name)
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {e}")
            failed_tests.append(test_name)
    
    # Print results
    print("\n" + "=" * 50)
    print("📊 TEST RESULTS")
    print("=" * 50)
    print(f"Tests run: {tester.tests_run}")
    print(f"Tests passed: {tester.tests_passed}")
    print(f"Tests failed: {len(failed_tests)}")
    print(f"Success rate: {(tester.tests_passed/tester.tests_run*100):.1f}%")
    
    if failed_tests:
        print(f"\n❌ Failed tests: {', '.join(failed_tests)}")
        return 1
    else:
        print("\n✅ All tests passed!")
        return 0

if __name__ == "__main__":
    sys.exit(main())