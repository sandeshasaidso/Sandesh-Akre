import React from 'react';

export type ViewState = 'identify' | 'create' | 'health' | 'rescuer' | 'route';

export interface AnimalProfile {
  animal_name: string;
  species: string;
  estimated_age: string;
  health_condition: string;
  vaccination_status: string;
  sterilization: string;
  injury_history: string;
  location: string;
  generated_qr_text: string;
}

export interface NavItem {
  id: ViewState;
  label: string;
  icon: React.FC<any>;
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
}