from typing import Literal
from pydantic import BaseModel, Field, ConfigDict

MealTime = Literal["breakfast", "lunch", "snacks", "dinner"]
Diet = Literal["veg", "egg", "non-veg", "anything"]
Spice = Literal["mild", "medium", "hot"]
Cuisine = Literal["South Indian", "North Indian", "Biryani", "Chinese", "Rolls", "Street", "Cafe"]
Priority = Literal["protein", "filling", "light", "deals", "quick"]
Campus = Literal["Anywhere", "North Gate", "Hostel Circle", "Library Lawn", "South Mess"]

class Preferences(BaseModel):
    model_config = ConfigDict(extra="ignore")
    budget: float = Field(gt=0, le=100000)
    mealTime: MealTime
    diet: Diet
    cuisines: list[Cuisine] = []
    spice: Spice
    priorities: list[Priority] = []
    campus: Campus = "Anywhere"

class AskRequest(BaseModel):
    message: str = Field(min_length=1, max_length=400)
    prefs: Preferences
    menu: list[dict] = []

class PlanRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    totalBudget: float = Field(gt=0, le=100000)
    diet: Diet = "veg"
    cuisines: list[Cuisine] = []
    spice: Spice = "medium"
    priorities: list[Priority] = []
    campus: Campus = "Anywhere"
    slots: list[MealTime] = ["breakfast", "lunch", "snacks", "dinner"]
