import json
from js import Response

async def handle_posts_request(request, env):
    method = request.method
    
    if method == "GET":
        # List all posts
        try:
            results = await env.DB.prepare("SELECT * FROM posts ORDER BY created_at DESC").all()
            return Response.new(json.dumps(results.results), headers={"Content-Type": "application/json"})
        except Exception as e:
             return Response.new(json.dumps({"error": str(e)}), status=500, headers={"Content-Type": "application/json"})

    elif method == "POST":
        # Create a new post
        try:
            body = await request.json()
            title = body.get("title")
            content = body.get("content")
            tags = body.get("tags", "")
            
            if not title or not content:
                 return Response.new(json.dumps({"error": "Missing title or content"}), status=400, headers={"Content-Type": "application/json"})

            await env.DB.prepare("INSERT INTO posts (title, content, tags, created_at) VALUES (?, ?, ?, datetime('now'))").bind(title, content, tags).run()
            return Response.new(json.dumps({"message": "Post created"}), status=201, headers={"Content-Type": "application/json"})
        except Exception as e:
            return Response.new(json.dumps({"error": str(e)}), status=500, headers={"Content-Type": "application/json"})

    return Response.new("Method not allowed", status=405)
