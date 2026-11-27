# ============================================================
# app.py  –  Flask backend for Intelligent Web Dashboard
# Experiments 8-12
# ============================================================

import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_pymongo import PyMongo
from dotenv import load_dotenv
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from PIL import Image
import io
import datetime

# ── Load environment variables from .env ──────────────────
load_dotenv()

app = Flask(__name__)

# ── CORS: allow requests from the frontend origin ─────────
CORS(app, resources={r"/api/*": {"origins": "*"}})

# ── MongoDB config with fast timeout ───────────────────────
mongo_uri = os.getenv("MONGO_URI", "mongodb://localhost:27017/ai_fullstack")
if "?" in mongo_uri:
    mongo_uri += "&serverSelectionTimeoutMS=4000"
else:
    mongo_uri += "?serverSelectionTimeoutMS=4000"

app.config["MONGO_URI"] = mongo_uri
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024   # 5 MB upload limit

mongo = PyMongo(app)

# ── Sentiment analyser (VADER – no model download needed) ─
analyser = SentimentIntensityAnalyzer()


# ──────────────────────────────────────────────────────────
# Health check
# ──────────────────────────────────────────────────────────
@app.route("/api/health")
def health():
    return jsonify({"status": "ok"})


# ──────────────────────────────────────────────────────────
# Experiment 8 helper: dominant-colour classifier
# ──────────────────────────────────────────────────────────
def classify_image(pil_image):
    """
    Very simple colour-based classifier for the demo.
    Resizes the image to 1×1 and reads the average colour,
    then maps it to a rough label.
    """
    img = pil_image.convert("RGB").resize((1, 1))
    r, g, b = img.getpixel((0, 0))

    if r > g and r > b:
        label, confidence = "Red Object", round(r / 255, 2)
    elif g > r and g > b:
        label, confidence = "Green Object", round(g / 255, 2)
    elif b > r and b > g:
        label, confidence = "Blue Object", round(b / 255, 2)
    else:
        label, confidence = "Neutral / Grey Object", round(max(r, g, b) / 255, 2)

    return label, confidence


# ──────────────────────────────────────────────────────────
# POST /api/sentiment
# Body: { "text": "..." }
# Returns: { label, score, compound }
# ──────────────────────────────────────────────────────────
@app.route("/api/sentiment", methods=["POST"])
def sentiment():
    data = request.get_json(silent=True) or {}
    text = data.get("text", "").strip()

    if not text:
        return jsonify({"error": "text field is required"}), 400

    scores = analyser.polarity_scores(text)
    compound = scores["compound"]

    if compound >= 0.05:
        label = "Positive"
    elif compound <= -0.05:
        label = "Negative"
    else:
        label = "Neutral"

    # Save to MongoDB (gracefully handle DB connection issues)
    try:
        db_name = os.getenv("DB_NAME", "ai_fullstack")
        mongo.cx[db_name]["predictions"].insert_one({
            "type": "sentiment",
            "text": text,
            "label": label,
            "score": compound,
            "timestamp": datetime.datetime.utcnow()
        })
    except Exception as e:
        print("Warning: MongoDB save failed:", e)

    return jsonify({"label": label, "score": compound, "compound": compound})


# ──────────────────────────────────────────────────────────
# GET /api/predictions
# Returns all saved predictions (newest first)
# ──────────────────────────────────────────────────────────
@app.route("/api/predictions")
def predictions():
    try:
        db_name = os.getenv("DB_NAME", "ai_fullstack")
        docs = list(
            mongo.cx[db_name]["predictions"]
            .find({}, {"_id": 0})
            .sort("timestamp", -1)
            .limit(50)
        )
        for d in docs:
            if isinstance(d.get("timestamp"), datetime.datetime):
                d["timestamp"] = d["timestamp"].strftime("%Y-%m-%d %H:%M:%S")
        return jsonify(docs)
    except Exception as e:
        print("MongoDB predictions error:", e)
        return jsonify([])


# ──────────────────────────────────────────────────────────
# GET /api/stats
# Returns count of Positive / Negative / Neutral predictions
# ──────────────────────────────────────────────────────────
@app.route("/api/stats")
def stats():
    default_stats = {"Positive": 0, "Negative": 0, "Neutral": 0}
    try:
        db_name = os.getenv("DB_NAME", "ai_fullstack")
        pipeline = [
            {"$match": {"type": "sentiment"}},
            {"$group": {"_id": "$label", "count": {"$sum": 1}}}
        ]
        results = list(mongo.cx[db_name]["predictions"].aggregate(pipeline))
        stats_dict = {**default_stats, **{r["_id"]: r["count"] for r in results}}
        return jsonify(stats_dict)
    except Exception as e:
        print("MongoDB stats error:", e)
        return jsonify(default_stats)


# ──────────────────────────────────────────────────────────
# POST /api/classify   (Experiment 8)
# Form-data field: "image" (JPEG or PNG, max 5 MB)
# Returns: { label, confidence }
# ──────────────────────────────────────────────────────────
@app.route("/api/classify", methods=["POST"])
def classify():
    if "image" not in request.files:
        return jsonify({"error": "No image file provided. Use field name 'image'"}), 400

    file = request.files["image"]

    if file.filename == "":
        return jsonify({"error": "No file selected"}), 400

    allowed_types = {"image/jpeg", "image/png"}
    if file.content_type not in allowed_types:
        return jsonify({"error": "Only JPEG and PNG images are allowed"}), 400

    try:
        image_bytes = file.read()
        pil_image = Image.open(io.BytesIO(image_bytes))
        pil_image.verify()
        pil_image = Image.open(io.BytesIO(image_bytes))
    except Exception:
        return jsonify({"error": "Invalid or corrupted image file"}), 400

    label, confidence = classify_image(pil_image)

    try:
        db_name = os.getenv("DB_NAME", "ai_fullstack")
        mongo.cx[db_name]["image_predictions"].insert_one({
            "filename": file.filename,
            "label": label,
            "confidence": confidence,
            "timestamp": datetime.datetime.utcnow()
        })
    except Exception as e:
        print("Warning: MongoDB save failed:", e)

    return jsonify({"label": label, "confidence": confidence})


# ──────────────────────────────────────────────────────────
# Error handler: file too large (413)
# ──────────────────────────────────────────────────────────
@app.errorhandler(413)
def file_too_large(e):
    return jsonify({"error": "File is too large. Maximum size is 5 MB"}), 413


# ──────────────────────────────────────────────────────────
if __name__ == "__main__":
    app.run(debug=True, port=5000)
