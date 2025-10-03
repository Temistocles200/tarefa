# Allinone TTS - Plataforma Profissional de Texto para Fala

## 🎯 Visão Geral

Plataforma profissional de conversão de texto para fala (TTS) com interface moderna, controles avançados e arquitetura robusta.

## ✨ Características

### 🎤 **TTS Avançado**
- Síntese de voz em tempo real
- Múltiplas vozes em português brasileiro
- Controles precisos de velocidade, tom e volume
- Qualidade profissional de áudio

### 🛡️ **Segurança**
- Validação rigorosa de entrada
- Proteção contra XSS e CSRF
- Sanitização de dados
- Logs de segurança

### 🏗️ **Arquitetura**
- Padrão MVC
- API REST padronizada
- Singleton para banco de dados
- Código modular e escalável

### 📱 **Interface**
- Design responsivo moderno
- Experiência de usuário intuitiva
- Notificações em tempo real
- Controles profissionais

## 🚀 Instalação

### Pré-requisitos
- XAMPP (Apache + MySQL + PHP 7.4+)
- Navegador moderno (Chrome, Firefox, Edge)

### Configuração

1. **Clone o projeto**
   ```bash
   git clone [repositório]
   cd allinone-tts
   ```

2. **Configure o XAMPP**
   - Inicie Apache e MySQL
   - Coloque os arquivos em `htdocs/allinone-tts`

3. **Configure o banco**
   - Acesse: `http://localhost/allinone-tts/db.php`
   - Banco será criado automaticamente

4. **Acesse a aplicação**
   - Site: `http://localhost/allinone-tts/index.html`
   - Dashboard: `http://localhost/allinone-tts/admin/dashboard.php`

## 📁 Estrutura do Projeto

```
allinone-tts/
├── assets/
│   ├── css/
│   │   └── main.css          # Estilos profissionais
│   └── js/
│       └── app.js            # JavaScript modular
├── config/
│   └── database.php          # Classe de banco singleton
├── api/
│   └── tts.php              # API REST
├── admin/
│   └── dashboard.php         # Painel administrativo
├── index.html               # Página principal
├── db.php                   # Teste de conexão
└── README.md               # Documentação
```

## 🔧 Uso

### Interface Principal

1. **Digite o texto** na área de entrada
2. **Selecione a voz** desejada
3. **Ajuste configurações** (velocidade, tom, volume)
4. **Clique em "Gerar Áudio"**
5. **Use os controles** para reproduzir/pausar/parar

### Exemplos Rápidos

- **Narrativa**: Histórias e contos
- **Podcast**: Apresentações profissionais
- **Anúncio**: Marketing e publicidade
- **Meditação**: Relaxamento guiado

### Atalhos

- `Ctrl + Enter`: Gerar áudio
- `Espaço`: Play/Pause (quando focado)

## 🛠️ API

### Endpoints

#### POST `/api/tts.php`
Salva histórico de TTS
```json
{
  "text": "Texto para conversão",
  "voiceName": "Nome da voz",
  "settings": {
    "rate": 1.0,
    "pitch": 1.0,
    "volume": 1.0
  }
}
```

#### GET `/api/tts.php`
Recupera histórico
```json
{
  "success": true,
  "data": [...],
  "total": 100
}
```

## 🔒 Segurança

### Implementações
- **Sanitização**: Todos os inputs são sanitizados
- **Validação**: Comprimento máximo de 5000 caracteres
- **Headers**: CORS e CSP configurados
- **Logs**: Registro de atividades suspeitas

### Boas Práticas
- Prepared statements para SQL
- Escape de HTML
- Validação no frontend e backend
- Rate limiting (planejado)

## 📊 Monitoramento

### Dashboard Administrativo
- Estatísticas de uso
- Status do sistema
- Ferramentas de diagnóstico
- Logs de atividade

### Métricas
- Áudios gerados
- Usuários ativos
- Performance do sistema
- Erros e exceções

## 🌐 Compatibilidade

### Navegadores Suportados
- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 11+
- ✅ Edge 79+

### Tecnologias
- **Frontend**: HTML5, CSS3, JavaScript ES6+
- **Backend**: PHP 7.4+, MySQL 5.7+
- **APIs**: Web Speech API, Fetch API
- **Frameworks**: Vanilla JS (sem dependências)

## 🚀 Performance

### Otimizações
- CSS e JS minificados
- Lazy loading de vozes
- Cache de configurações
- Compressão de assets

### Métricas Alvo
- First Paint: < 1s
- Time to Interactive: < 2s
- Lighthouse Score: > 90

## 🔄 Atualizações

### Versão Atual: 1.0.0
- ✅ TTS funcional
- ✅ Interface profissional
- ✅ API REST
- ✅ Dashboard administrativo

### Roadmap
- [ ] Autenticação de usuários
- [ ] Múltiplos idiomas
- [ ] Export de áudio
- [ ] Integração com APIs externas
- [ ] PWA (Progressive Web App)

## 🤝 Contribuição

### Como Contribuir
1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -am 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

### Padrões de Código
- PSR-12 para PHP
- ESLint para JavaScript
- Prettier para formatação
- Comentários em português

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 👨‍💻 Autor

**Ricardo Temístocles**
- GitHub: [@ricardotemistocles](https://github.com/ricardotemistocles)
- Email: ricardo@allinone.com

## 🙏 Agradecimentos

- Web Speech API pela tecnologia de TTS
- Font Awesome pelos ícones
- Comunidade PHP pela documentação
- Beta testers pelo feedback

---

**Allinone TTS** - Transformando texto em fala profissional desde 2024 🎤