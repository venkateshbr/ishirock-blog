from js import Response, URL
import json

async def handle_rss_request(request, env):
    method = request.method
    
    if method == "GET":
        # List all feeds
        try:
            results = await env.DB.prepare("SELECT * FROM feeds").all()
            return Response.new(json.dumps(results.results), headers={"Content-Type": "application/json"})
        except Exception as e:
             return Response.new(json.dumps({"error": str(e)}), status=500, headers={"Content-Type": "application/json"})

    elif method == "POST":
        # Add a new feed
        try:
            body = await request.json()
            url = body.get("url")
            name = body.get("name")
            
            if not url or not name:
                 return Response.new(json.dumps({"error": "Missing url or name"}), status=400, headers={"Content-Type": "application/json"})

            await env.DB.prepare("INSERT INTO feeds (url, name, created_at) VALUES (?, ?, datetime('now'))").bind(url, name).run()
            return Response.new(json.dumps({"message": "Feed added"}), status=201, headers={"Content-Type": "application/json"})
        except Exception as e:
            return Response.new(json.dumps({"error": str(e)}), status=500, headers={"Content-Type": "application/json"})

    elif method == "DELETE":
        # Delete a feed
        try:
            url = URL.new(request.url)
            id = url.searchParams.get("id")
            
            if not id:
                return Response.new(json.dumps({"error": "Missing id"}), status=400, headers={"Content-Type": "application/json"})
                
            await env.DB.prepare("DELETE FROM feeds WHERE id = ?").bind(id).run()
            return Response.new(json.dumps({"message": "Feed deleted"}), status=200, headers={"Content-Type": "application/json"})
        except Exception as e:
            return Response.new(json.dumps({"error": str(e)}), status=500, headers={"Content-Type": "application/json"})

    return Response.new("Method not allowed", status=405)
