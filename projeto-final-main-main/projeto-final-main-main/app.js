import React from 'react';
import { Button } from 'react-native';
import { generateSpeech } from './ttsService';

export default function App() {

  const handlePlayAudio = async () => {
    try {
      const audioData = await generateSpeech("Olá, teste!");
      
      
      const { Audio } = require('expo-av');
      const soundObject = new Audio.Sound();
      await soundObject.loadAsync({ uri: URL.createObjectURL(new Blob([audioData])) });
      await soundObject.playAsync();
      
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  return (
    <Button title="Gerar Áudio" onPress={handlePlayAudio} />
  );
}
