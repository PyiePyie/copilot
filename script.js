// グローバル変数
let currentMemoId = null;
let memos = [];

// ページ読み込み時にメモリストを読み込む
document.addEventListener('DOMContentLoaded', function() {
    loadMemos();

    // イベントリスナー
    document.getElementById('load-memo').addEventListener('click', loadSelectedMemo);
    document.getElementById('save').addEventListener('click', saveMemo);
    document.getElementById('new-memo').addEventListener('click', createNewMemo);
    document.getElementById('delete-memo').addEventListener('click', deleteMemo);
});

// サーバーからすべてのメモを読み込む関数
function loadMemos() {
    fetch('/memos')
        .then(response => response.json())
        .then(data => {
            memos = data;
            updateMemoSelect();
        })
        .catch(error => {
            console.error('メモリストの読み込みに失敗しました:', error);
        });
}

// メモ選択ドロップダウンを更新
function updateMemoSelect() {
    const select = document.getElementById('memo-select');
    select.innerHTML = '<option value="">新しいメモを作成</option>';
    memos.forEach(memo => {
        const option = document.createElement('option');
        option.value = memo.id;
        const date = new Date(memo.timestamp).toLocaleString('ja-JP');
        const title = memo.content.substring(0, 20) + (memo.content.length > 20 ? '...' : '');
        option.textContent = `${date} - ${title}`;
        select.appendChild(option);
    });
}

// 選択されたメモを読み込む
function loadSelectedMemo() {
    const select = document.getElementById('memo-select');
    const id = select.value;
    if (id) {
        const memo = memos.find(m => m.id === id);
        if (memo) {
            document.getElementById('memo').value = memo.content;
            currentMemoId = id;
        }
    } else {
        document.getElementById('memo').value = '';
        currentMemoId = null;
    }
}

// メモを保存する関数
function saveMemo() {
    const content = document.getElementById('memo').value;
    if (!content.trim()) {
        alert('メモの内容を入力してください。');
        return;
    }

    if (currentMemoId) {
        // 既存のメモを更新
        fetch(`/memos/${currentMemoId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ content })
        })
        .then(response => response.json())
        .then(data => {
            alert('メモが更新されました！');
            loadMemos(); // リストを更新
        })
        .catch(error => {
            console.error('メモの更新に失敗しました:', error);
            alert('更新に失敗しました');
        });
    } else {
        // 新しいメモを作成
        fetch('/memos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ content })
        })
        .then(response => response.json())
        .then(data => {
            alert('新しいメモが作成されました！');
            currentMemoId = data.id;
            loadMemos(); // リストを更新
        })
        .catch(error => {
            console.error('メモの作成に失敗しました:', error);
            alert('作成に失敗しました');
        });
    }
}

// 新しいメモを作成
function createNewMemo() {
    document.getElementById('memo').value = '';
    currentMemoId = null;
    document.getElementById('memo-select').value = '';
}

// メモを削除
function deleteMemo() {
    const select = document.getElementById('memo-select');
    const id = select.value;
    if (!id) {
        alert('削除するメモを選択してください。');
        return;
    }

    if (confirm('このメモを削除しますか？')) {
        fetch(`/memos/${id}`, {
            method: 'DELETE'
        })
        .then(response => response.json())
        .then(data => {
            alert('メモが削除されました！');
            document.getElementById('memo').value = '';
            currentMemoId = null;
            loadMemos(); // リストを更新
        })
        .catch(error => {
            console.error('メモの削除に失敗しました:', error);
            alert('削除に失敗しました');
        });
    }
}