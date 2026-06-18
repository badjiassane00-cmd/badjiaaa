


if ! command -v json-server &> /dev/null; then
    echo "⚙️  Installation de json-server..."
    npm install -g json-server
fi

echo "🚀 Démarrage de json-server sur http://localhost:3000"
echo "📂 Base de données : db.json"
echo ""
echo "  Comptes disponibles → http://localhost:3000/comptes"
echo ""
echo "  Ouvre ensuite index.html dans ton navigateur (avec Live Server ou autre)."
echo "  Appuie sur Ctrl+C pour arrêter."
echo ""

json-server --watch db.json --port 3000
