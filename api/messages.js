import { neon } from '@neondatabase/serverless';

export default {
  async fetch(request) {
    try {
      // データベース接続の設定
      const sql = neon(process.env.DATABASE_URL);

      // GETリクエスト：新しい順に50件取得
      if (request.method === 'GET') {
        const messages = await sql`
          SELECT id, nickname, body, created_at 
          FROM messages 
          ORDER BY created_at DESC 
          LIMIT 50
        `;
        
        return new Response(JSON.stringify(messages), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      // POSTリクエスト：データのバリデーションと追加
      if (request.method === 'POST') {
        const { nickname, body } = await request.json();

        // 文字数チェック
        if (!nickname || nickname.trim().length === 0 || nickname.length > 20) {
          return new Response(JSON.stringify({ error: 'ニックネームは1文字以上、20文字以内で入力してください。' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        
        if (!body || body.trim().length === 0 || body.length > 140) {
          return new Response(JSON.stringify({ error: 'ひとことは1文字以上、140文字以内で入力してください。' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        // データベースに挿入（タグ付きテンプレートでSQLインジェクション対策）
        await sql`
          INSERT INTO messages (nickname, body) 
          VALUES (${nickname.trim()}, ${body.trim()})
        `;

        return new Response(JSON.stringify({ success: true }), {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      // 許可されていないメソッドの場合
      return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
        status: 405,
        headers: { 'Content-Type': 'application/json' },
      });

    } catch (error) {
      console.error('API Error:', error);
      return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  },
};
