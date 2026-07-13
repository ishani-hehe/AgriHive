<div align="center">
  <h1>AgriHive: Autonomous Crop Hazard Defense Network 🌾</h1>
  <p><b>A decentralized immune system for regional agriculture. When a hazard hits, it predicts the path and warns downwind farms in their local language.</b></p>
  <br/>
</div>

## 🧬 Architecture
```mermaid
graph TD
    A[Farmer Voice Report] -->|Marathi| B(Sarvam AI Intent parsing)
    B --> C{Base44 Auto-Generated Endpoint}
    C --> D[(Neo4j Geographical Graph)]
    D --> E(Render Background Worker)
    E -->|Upwind Traversal| F[Voice Warning to Downwind Farms]
```

## 🚀 Tech Stack (HackHazards '26 Tracks)
*   **Base44:** Vibe-coded API generation and Command Center Dashboard logic.
*   **Neo4j AuraDB:** GraphRAG and spatial mapping for predictive analytics.
*   **Sarvam AI:** Multi-lingual voice processing (STT/TTS) for vernacular intent extraction.
*   **Render Workflows:** Distributed background orchestration and heavy graph traversal.
*   **Expo:** Cross-platform mobile client for field deployment.

## 🛠️ Quick Start

```bash
git clone https://github.com/lakshanmuruganandam/AgriHive.git
cd AgriHive
npm install
npm run start
```
