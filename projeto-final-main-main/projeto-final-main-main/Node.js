const mysql = require('mysql2/promise');
const fetch = require('node-fetch');

async function gerarAudio(texto, voz) {
  
    const response = await fetch('https://api.elevenlabs.io/v1/text-to-speech', {
        method: 'POST',
        headers: {
            'Authorization': 'sk_05bfd72fed3f09babb3bae330dbcacaefeefe8a77136f1b5',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ text: texto, voice: voz })
    });

    const audioBuffer = await response.arrayBuffer();

   
    const fs = require('fs');
    const fileName = `audio_${Date.now()}.mp3`;
    fs.writeFileSync(fileName, Buffer.from(audioBuffer));

   
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: 'SUA_SENHA',
        database: 'seu_banco'
    });

    await connection.execute(
        'INSERT INTO audios (texto, voz, arquivo_url) VALUES (?, ?, ?)',
        [texto, voz, fileName]
    );

    console.log('Áudio gerado e registrado no banco!');
    await connection.end();
}


gerarAudio("Olá, mundo!", "EXAMPLE_VOICE_ID");
