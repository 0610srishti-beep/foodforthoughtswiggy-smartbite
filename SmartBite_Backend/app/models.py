from sqlalchemy import Boolean, Float, Integer, JSON, String
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base

class FoodItem(Base):
    __tablename__ = "food_items"

    id: Mapped[str] = mapped_column(String(80), primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    restaurant: Mapped[str] = mapped_column(String(120), nullable=False)
    cuisine: Mapped[str] = mapped_column(String(50), nullable=False)
    diet: Mapped[str] = mapped_column(String(20), nullable=False)
    price: Mapped[float] = mapped_column(Float, nullable=False)
    originalPrice: Mapped[float | None] = mapped_column(Float, nullable=True)
    rating: Mapped[float] = mapped_column(Float, nullable=False, default=0)
    timeMins: Mapped[int] = mapped_column(Integer, nullable=False)
    calories: Mapped[int] = mapped_column(Integer, nullable=False)
    protein: Mapped[int] = mapped_column(Integer, nullable=False)
    spice: Mapped[str] = mapped_column(String(20), nullable=False)
    mealTimes: Mapped[list] = mapped_column(JSON, nullable=False)
    zone: Mapped[str] = mapped_column(String(50), nullable=False)
    image: Mapped[str] = mapped_column(String(255), nullable=False)
    includes: Mapped[str] = mapped_column(String(400), nullable=False)
    serves: Mapped[int] = mapped_column(Integer, nullable=False, default=1)

    def as_dict(self):
        return {
            "id": self.id, "name": self.name, "restaurant": self.restaurant,
            "cuisine": self.cuisine, "diet": self.diet, "price": self.price,
            "originalPrice": self.originalPrice, "rating": self.rating,
            "timeMins": self.timeMins, "calories": self.calories,
            "protein": self.protein, "spice": self.spice,
            "mealTimes": self.mealTimes, "zone": self.zone,
            "image": self.image, "includes": self.includes,
            "serves": self.serves,
        }


class Offer(Base):
    __tablename__ = "offers"

    id: Mapped[str] = mapped_column(String(80), primary_key=True)
    restaurant: Mapped[str] = mapped_column(String(120), nullable=False)
    code: Mapped[str | None] = mapped_column(String(40), nullable=True)
    kind: Mapped[str] = mapped_column(String(30), nullable=False)
    flatOff: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    percentOff: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    maxDiscount: Mapped[int | None] = mapped_column(Integer, nullable=True)
    minOrder: Mapped[int] = mapped_column(Integer, nullable=False)
    freeDelivery: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    label: Mapped[str] = mapped_column(String(80), nullable=False)
    detail: Mapped[str] = mapped_column(String(400), nullable=False)
    restrictions: Mapped[list] = mapped_column(JSON, nullable=False)

    def as_dict(self):
        return {
            "id": self.id, "restaurant": self.restaurant, "code": self.code,
            "kind": self.kind, "flatOff": self.flatOff, "percentOff": self.percentOff,
            "maxDiscount": self.maxDiscount, "minOrder": self.minOrder,
            "freeDelivery": self.freeDelivery, "label": self.label,
            "detail": self.detail, "restrictions": self.restrictions,
        }
