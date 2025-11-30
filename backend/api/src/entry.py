from js import Response, URL
import json
from rss import handle_rss_request
from posts import handle_posts_request
from config import handle_config_request

async def on_fetch(request, env):
    url = URL.new(request.url)
    path = url.pathname
    
    if path.startswith("/rss"):
        return await handle_rss_request(request, env)
    elif path.startswith("/posts"):
        return await handle_posts_request(request, env)
    elif path.startswith("/config"):
        return await handle_config_request(request, env)
        
    return Response.new("Not Found", status=404)
