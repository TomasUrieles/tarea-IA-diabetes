import React, { useState } from "react";
import { SafeAreaView, ScrollView, View, Text, TextInput, Button, Alert } from "react-native";
import Slider from "@react-native-community/slider";
import axios from "axios";

interface Feature {
  key: string;
  label: string;
  min: number;
  max: number;
  step?: number;
}

const features: Feature[] = [
  { key: "Age", label: "Edad", min: 18, max: 89 },
  { key: "Pregnancies", label: "Embarazos", min: 0, max: 16 },
  { key: "BMI", label: "Índice de masa corporal (BMI)", min: 15, max: 49.66 },
  { key: "Glucose", label: "Glucosa", min: 50, max: 207.2 },
  { key: "BloodPressure", label: "Presión arterial", min: 60, max: 138 },
  { key: "HbA1c", label: "HbA1c", min: 4, max: 6.9 },
  { key: "LDL", label: "LDL", min: -12, max: 202.2 },
  { key: "HDL", label: "HDL", min: -9.2, max: 107.8 },
  { key: "Triglycerides", label: "Triglicéridos", min: 50, max: 345.8 },
  { key: "WaistCircumference", label: "Cintura", min: 40.3, max: 163 },
  { key: "HipCircumference", label: "Cadera", min: 54.8, max: 156.6 },
  { key: "WHR", label: "Relación Cintura-Cadera (WHR)", min: 0.42, max: 1.49 },
  { key: "FamilyHistory", label: "Historial familiar (0 = No, 1 = Sí)", min: 0, max: 1, step: 1 },
  { key: "DietType", label: "Tipo de dieta (0 = Regular, 1 = Moderada, 2 = Estricta)", min: 0, max: 2, step: 1 },
  { key: "Hypertension", label: "Hipertensión (0 = No, 1 = Sí)", min: 0, max: 1, step: 1 },
  { key: "MedicationUse", label: "Uso de medicación (0 = No, 1 = Sí)", min: 0, max: 1, step: 1 },
];

export default function App() {
  const [ip, setIp] = useState("http://192.168.1.100:5001"); // IP y puerto por defecto
  const [values, setValues] = useState<Record<string, number>>(
    Object.fromEntries(features.map(f => [f.key, (f.min + f.max) / 2]))
  );
  const [loading, setLoading] = useState(false);

  const handlePredict = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${ip}/predict`, values);
      const { prediction, probability, risk_message } = response.data;
      Alert.alert("Resultado", `${risk_message}\nProbabilidad: ${(probability * 100).toFixed(2)}%`);
    } catch (error: any) {
      Alert.alert("Error", "No se pudo conectar al servidor. Verifica la IP y el puerto.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, padding: 20, backgroundColor: "#f8f8f8" }}>
      <ScrollView>
        <Text style={{ fontSize: 22, fontWeight: "bold", marginBottom: 10, textAlign: "center" }}>
          Predictor de Riesgo de Diabetes
        </Text>

        <Text style={{ fontSize: 16, marginBottom: 5 }}>IP del Servidor (ej. http://192.168.1.100:5001)</Text>
        <TextInput
          value={ip}
          onChangeText={setIp}
          style={{
            borderWidth: 1,
            borderColor: "#ccc",
            padding: 8,
            borderRadius: 8,
            marginBottom: 20,
            backgroundColor: "#fff",
          }}
        />

        {features.map((f) => (
          <View key={f.key} style={{ marginBottom: 20 }}>
            <Text style={{ fontWeight: "bold" }}>{f.label}: {values[f.key].toFixed(2)}</Text>
            <Slider
              minimumValue={f.min}
              maximumValue={f.max}
              step={f.step || 0.1}
              value={values[f.key]}
              onValueChange={(v) => setValues((prev) => ({ ...prev, [f.key]: v }))}
              minimumTrackTintColor="#007aff"
              maximumTrackTintColor="#ccc"
            />
          </View>
        ))}

        <Button title={loading ? "Procesando..." : "Predecir"} onPress={handlePredict} disabled={loading} />
      </ScrollView>
    </SafeAreaView>
  );
}
