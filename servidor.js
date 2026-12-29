const express = require('express');
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('tapronto.db');
db.exec(`
    CREATE TABLE IF NOT EXISTS os (
        codigo TEXT PRIMARY KEY,
        nome TEXT NOT NULL,
        contato TEXT NOT NULL,
        aparelho TEXT NOT NULL,
        defeito TEXT NOT NULL,
        observacao TEXT,
        status TEXT NOT NULL DEFAULT 'Recebido',
        criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
`);
const app = express();
app.use(express.json());
app.use(express.static(__dirname));
app.post('/os', (req, res) => {
    const { nome, contato, aparelho, defeito, observacao } = req.body;

    if (!nome || !contato || !aparelho || !defeito) {
        return res.status(400).json({ error: 'Todos os campos obrigatórios devem ser preenchidos.' });
    }

    let codigo;
    do {
        codigo = 'os-' + Math.floor(1000 + Math.random() * 9000);
    } while (db.prepare('SELECT 1 FROM os WHERE codigo = ?').get(codigo));

    db.prepare(`
        INSERT INTO os (codigo, nome, contato, aparelho, defeito, observacao)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(codigo, nome, contato, aparelho, defeito, observacao || null);

    res.status(201).json({ codigo, status: 'Recebido' });
});

app.get('/os', (req, res) => {
    const lista = db.prepare('SELECT * FROM os ORDER BY criado_em DESC').all();
    res.json(lista);
});

app.get('/os/:codigo', (req, res) => {
    const os = db.prepare('SELECT * FROM os WHERE codigo = ?').get(req.params.codigo);
    if (!os) return res.status(404).json({ erro: 'OS não encontrada' });
    res.json(os);
});

app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000');
});