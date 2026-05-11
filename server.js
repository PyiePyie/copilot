const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;
const MEMO_FILE = path.join(__dirname, 'memos.json');

app.use(cors());
app.use(express.json());
app.use(express.static('.')); // 静的ファイルを提供

// メモファイルが存在しない場合は作成
if (!fs.existsSync(MEMO_FILE)) {
    fs.writeFileSync(MEMO_FILE, JSON.stringify([]));
}

// GET /memos - すべてのメモを取得
app.get('/memos', (req, res) => {
    try {
        const data = fs.readFileSync(MEMO_FILE, 'utf8');
        const memos = JSON.parse(data);
        res.json(memos);
    } catch (error) {
        res.status(500).json({ error: 'メモの読み込みに失敗しました' });
    }
});

// POST /memos - 新しいメモを作成
app.post('/memos', (req, res) => {
    try {
        const { content } = req.body;
        const data = fs.readFileSync(MEMO_FILE, 'utf8');
        const memos = JSON.parse(data);
        const newMemo = {
            id: Date.now().toString(),
            content,
            timestamp: new Date().toISOString()
        };
        memos.push(newMemo);
        fs.writeFileSync(MEMO_FILE, JSON.stringify(memos, null, 2));
        res.json(newMemo);
    } catch (error) {
        res.status(500).json({ error: 'メモの作成に失敗しました' });
    }
});

// PUT /memos/:id - メモを更新
app.put('/memos/:id', (req, res) => {
    try {
        const { id } = req.params;
        const { content } = req.body;
        const data = fs.readFileSync(MEMO_FILE, 'utf8');
        let memos = JSON.parse(data);
        const index = memos.findIndex(memo => memo.id === id);
        if (index !== -1) {
            memos[index].content = content;
            memos[index].timestamp = new Date().toISOString();
            fs.writeFileSync(MEMO_FILE, JSON.stringify(memos, null, 2));
            res.json(memos[index]);
        } else {
            res.status(404).json({ error: 'メモが見つかりません' });
        }
    } catch (error) {
        res.status(500).json({ error: 'メモの更新に失敗しました' });
    }
});

// DELETE /memos/:id - メモを削除
app.delete('/memos/:id', (req, res) => {
    try {
        const { id } = req.params;
        const data = fs.readFileSync(MEMO_FILE, 'utf8');
        let memos = JSON.parse(data);
        memos = memos.filter(memo => memo.id !== id);
        fs.writeFileSync(MEMO_FILE, JSON.stringify(memos, null, 2));
        res.json({ message: 'メモが削除されました' });
    } catch (error) {
        res.status(500).json({ error: 'メモの削除に失敗しました' });
    }
});

app.listen(PORT, () => {
    console.log(`サーバーが http://localhost:${PORT} で起動しました`);
});