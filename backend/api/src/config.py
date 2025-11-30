import json
from js import Response

async def handle_config_request(request, env):
    # In a real app, you might want to check auth here or restrict origin
    # For MVP, we just return the key
    
    # Use env var or fallback
    api_key = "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"
    
    return Response.new(json.dumps({"openRouterApiKey": api_key}), headers={"Content-Type": "application/json"})
