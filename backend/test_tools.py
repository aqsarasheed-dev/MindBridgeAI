import json

from app.wellness_agent import (
    search_professionals,
    get_professional_details,
    recommend_breathing,
)

print("\n===== PSYCHOLOGIST SEARCH =====\n")

result = search_professionals.invoke({
    "city": "Lahore",
    "profession": "psychologist",
    "max_fee": 3000,
    "consultation_type": "any"
})

print(json.dumps(json.loads(result), indent=2))


print("\n===== THERAPIST SEARCH =====\n")

result = search_professionals.invoke({
    "city": "Lahore",
    "profession": "therapist",
    "consultation_type": "any"
})

print(json.dumps(json.loads(result), indent=2))


print("\n===== PSYCHIATRIST SEARCH =====\n")

result = search_professionals.invoke({
    "city": "Lahore",
    "profession": "psychiatrist",
    "consultation_type": "any"
})

print(json.dumps(json.loads(result), indent=2))


print("\n===== PROFESSIONAL DETAILS =====\n")

result = get_professional_details.invoke({
    "professional_id": "b7375cc5-1312-4f39-ba20-f6ade802a033"
})

print(json.dumps(json.loads(result), indent=2))


print("\n===== BREATHING TOOL =====\n")

result = recommend_breathing.invoke({})

print(json.dumps(json.loads(result), indent=2))