import requests

# POST mood
resp = requests.post("http://localhost:5000/mood", json={
    "mood_score": 7,
    "note": "Feeling good",
    "sentiment": "positive"
})
print("POST mood response:", resp.json())

# GET moods
resp = requests.get("http://localhost:5000/mood")
print("GET moods response:", resp.json())

# POST activity
resp = requests.post("http://localhost:5000/activities", json={
    "activity_name": "Meditation",
    "description": "10 minutes of deep breathing"
})
print("POST activity response:", resp.json())

# GET activities
resp = requests.get("http://localhost:5000/activities")
print("GET activities response:", resp.json())
# POST doctor suggestion
resp = requests.post("http://localhost:5000/doctor_suggestions", json={
    "suggestion": "Consider consulting a therapist if mood stays low"
})
print("POST doctor suggestion response:", resp.json())

# GET doctor suggestions
resp = requests.get("http://localhost:5000/doctor_suggestions")
print("GET doctor suggestions response:", resp.json())
