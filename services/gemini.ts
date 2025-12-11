import { GoogleGenAI, Type } from "@google/genai";

// Ensure API key is present
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const identifyStray = async (base64Image: string, qrData?: string) => {
  const model = "gemini-2.5-flash";
  const prompt = `
    You are UrbanPaws AI. Analyze this input.
    
    1. **Input Type Analysis**:
       - The user has uploaded an image. It might be:
         a) A photo of an animal.
         b) A photo of a QR code.
         c) A photo of an animal WEARING a QR tag.
       - A client-side scanner has already attempted to read a QR. Result: "${qrData || "No QR detected by scanner"}"
    
    2. **Database Simulation & Matching**:
       - PRETEND you have access to a database of stray animals.
       - If 'detected QR Data' is present, look up that ID.
       - If NO QR is present, perform a **Visual Match**:
         - Analyze unique features (coat pattern, scars, ear notches, collar).
         - If the animal looks distinctive, SIMULATE a match with a "previous record".
         - If it looks generic or unique in a new way, classify as "New Stray".

    3. **Output Requirements**:
       Provide a profile in Markdown.
       
       **If Match Found (Simulated):**
       - **Status**: ✅ MATCH FOUND (High Confidence)
       - **Name**: [Simulate Name, e.g., "Rusty"]
       - **Last Seen**: [Simulate Date]
       - **Previous Photos**: 
         > 🖼️ *[Simulated Thumb: Rusty_Oct2023.jpg]* 
         > 🖼️ *[Simulated Thumb: Rusty_Jan2024.jpg]*
         *(Explain: "These photos from previous records match the markings on the left ear.")*
       - **Health Updates**: Compare current condition to previous record.

       **If New Stray:**
       - **Status**: 🆕 NEW STRAY DETECTED
       - **Suggested Name**: [Suggest Name]
       - **Breed/Species**: [Identify]
       - **Age/Health**: [Estimate]
       - **Recommendation**: "Create a QR ID for this new stray."

    Be empathetic and helpful.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { mimeType: "image/jpeg", data: base64Image } },
        { text: prompt }
      ]
    }
  });

  return response.text;
};

export const createQRProfile = async (base64Image: string, location: string, notes: string) => {
  const model = "gemini-2.5-flash";
  const prompt = `
    Create a structured profile for this stray animal found at ${location}.
    User Notes: ${notes}
    
    Analyze the image to fill in missing details.
    
    CRITICAL: For 'generated_qr_text', create a pipe-separated string containing the key info so it provides context when scanned later. 
    Format: "URBANPAWS | ID: [RandomShortID] | Name: [Name] | Species: [Species] | Status: [HealthSummary]"
    
    Return strictly JSON matching this schema:
    {
      "animal_name": "Suggested Name",
      "species": "Dog/Cat",
      "estimated_age": "e.g., 2 years",
      "health_condition": "Summary",
      "vaccination_status": "Likely/Unlikely",
      "sterilization": "Yes/No (Ear notch)",
      "injury_history": "Visible scars/injuries",
      "location": "${location}",
      "generated_qr_text": "URBANPAWS | ID: 123 | Name: Buddy | Species: Dog | Status: Healthy"
    }
  `;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { mimeType: "image/jpeg", data: base64Image } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          animal_name: { type: Type.STRING },
          species: { type: Type.STRING },
          estimated_age: { type: Type.STRING },
          health_condition: { type: Type.STRING },
          vaccination_status: { type: Type.STRING },
          sterilization: { type: Type.STRING },
          injury_history: { type: Type.STRING },
          location: { type: Type.STRING },
          generated_qr_text: { type: Type.STRING },
        }
      }
    }
  });

  return response.text;
};

export const analyzeHealth = async (base64Image: string) => {
  const model = "gemini-2.5-flash";
  const prompt = `
    Act as a veterinary AI assistant for UrbanPaws. Analyze this image for health issues.
    Provide a report in Markdown:
    
    ## Health Analysis
    *   **Signs of Injury:** [Details]
    *   **Infection Markers:** [Details]
    *   **Body Condition Score:** (1-9 Scale)
    *   **Limping/Posture Assessment:** [Details]
    *   **Urgency Rating:** (Low/Moderate/Critical)
    
    ## Recommendations
    *   **Immediate Action:** [First-aid steps]
    *   **Next Step:** (Call Rescuer / Monitor / Feed)
  `;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { mimeType: "image/jpeg", data: base64Image } },
        { text: prompt }
      ]
    }
  });

  return response.text;
};

export const findRescuer = async (location: string, severity: string, userCoords?: {lat: number, lng: number}) => {
  const model = "gemini-2.5-flash";
  const prompt = `
    Find the best animal rescue centers or veterinarians near ${location}.
    The case severity is: ${severity}.
    
    Prioritize places with 24/7 availability if severity is high.
    
    List top 3 options. For each, provide:
    - Name
    - Approximate Distance
    - Expertise (e.g., Trauma, General)
    - Rating (if available)
    
    Finally, select the "Best Match" and explain why.
  `;

  const config: any = {
    tools: [{ googleMaps: {} }],
  };

  if (userCoords) {
    config.toolConfig = {
      retrievalConfig: {
        latLng: {
          latitude: userCoords.lat,
          longitude: userCoords.lng
        }
      }
    };
  }

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config
  });
  
  return response; 
};

export const optimizeRoute = async (locations: string[], userCoords?: {lat: number, lng: number}) => {
  const model = "gemini-2.5-flash";
  const locationList = locations.join("; ");
  const prompt = `
    I need to feed strays at these locations: ${locationList}.
    Optimize the travel route for efficiency.
    
    Use Google Maps data to identify these places.
    
    Output structured markdown:
    1. **Optimized Sequence**: Ordered list of locations.
    2. **Stats**: Estimated total distance and time.
    3. **Fuel Saved**: Estimate compared to non-optimized.
    4. **Directions**: Brief turn-by-turn or key directions between stops.
  `;

  const config: any = {
    tools: [{ googleMaps: {} }],
  };

  if (userCoords) {
    config.toolConfig = {
      retrievalConfig: {
        latLng: {
          latitude: userCoords.lat,
          longitude: userCoords.lng
        }
      }
    };
  }

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config
  });

  return response;
};