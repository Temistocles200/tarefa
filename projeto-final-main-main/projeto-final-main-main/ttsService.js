const ELEVEN_API_KEY = 'sk_05bfd72fed3f09babb3bae330dbcacaefeefe8a77136f1b5'; 

export async function generateSpeech(text, voiceId = 'EXAMPLE_VOICE_ID') {
  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'xi-api-key': ELEVEN_API_KEY
    },
    body: JSON.stringify({
      text: text,
      voice_settings: { stability: 0.75, similarity_boost: 0.75 }
    })
  });

  if (!response.ok) {
    throw new Error('Falha ao gerar áudio: ' + response.statusText);
  }

  const audioBuffer = await response.arrayBuffer();
  return audioBuffer;
}
