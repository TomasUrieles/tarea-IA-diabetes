from fastapi import FastAPI
from pydantic import BaseModel
import numpy as np
import joblib
from fastapi.middleware.cors import CORSMiddleware

# ========================
# Configuración del API
# ========================
app = FastAPI(
    title="API Predicción de Diabetes",
    description="API basada en Random Forest para predecir el riesgo de diabetes.",
    version="1.0.0"
)

# Permitir solicitudes desde el frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # En producción especifica tu dominio frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ========================
# Cargar modelos
# ========================
try:
    model = joblib.load("random_forest_model.joblib")
    scaler = joblib.load("scaler.joblib")
    print("✅ Modelos cargados correctamente.")
except Exception as e:
    print("❌ Error al cargar los modelos:", e)

# ========================
# Definir el esquema de entrada
# ========================
class PatientData(BaseModel):
    Age: float
    Pregnancies: float
    BMI: float
    Glucose: float
    BloodPressure: float
    HbA1c: float
    LDL: float
    HDL: float
    Triglycerides: float
    WaistCircumference: float
    HipCircumference: float
    WHR: float
    FamilyHistory: float
    DietType: float
    Hypertension: float
    MedicationUse: float

# ========================
# Ruta principal de prueba
# ========================
@app.get("/")
def root():
    return {"message": "API de Predicción de Diabetes funcionando correctamente ✅"}

# ========================
# Ruta de predicción
# ========================
@app.post("/predict")
def predict_diabetes(data: PatientData):
    """
    Recibe un JSON con los datos del paciente, 
    los transforma con el scaler y predice riesgo de diabetes.
    """
    try:
        # Convertir a numpy array (sin nombres de columnas)
        input_data = np.array([
            data.Age, data.Pregnancies, data.BMI, data.Glucose, data.BloodPressure,
            data.HbA1c, data.LDL, data.HDL, data.Triglycerides,
            data.WaistCircumference, data.HipCircumference, data.WHR,
            data.FamilyHistory, data.DietType, data.Hypertension, data.MedicationUse
        ]).reshape(1, -1)

        # Escalar los datos
        scaled_data = scaler.transform(input_data)

        # Predecir probabilidad
        probability = model.predict_proba(scaled_data)[0][1]

        # Determinar riesgo según umbral 0.5
        prediction = 1 if probability > 0.5 else 0

        result = {
            "prediction": int(prediction),
            "probability": round(float(probability), 4),
            "risk_message": "Tiene riesgo de diabetes" if prediction == 1 else "No tiene riesgo de diabetes"
        }

        return result

    except Exception as e:
        return {"error": str(e)}

# ========================
# Ejecución local
# ========================
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5001)
