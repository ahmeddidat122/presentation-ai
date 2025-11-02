# Quick Fix Guide: Different Server Deployment

## **Problem Identified**

If frontend and backend are on **different servers/IPs**, the auto-detection will fail:

- Frontend auto-detects: `http://${frontend_hostname}:8000`
- But backend might be at: `http://${different_ip}:8000`

## **Solution: Environment Variable**

The code already supports this! Just set an environment variable.

### **Steps:**

1. **Create `.env` file in `frontend/` directory:**
```env
REACT_APP_API_URL=http://YOUR_BACKEND_IP:8000
```

**Example:**
```env
REACT_APP_API_URL=http://192.168.10.214:8000
```

2. **Restart frontend** - React will pick up the new environment variable

3. **Done!** ✅

---

## **Verification**

After setting the env variable, check browser console:
```
API Request: POST http://YOUR_BACKEND_IP:8000/generate-presentation/
```

Should show the correct backend IP.

---

## **Alternative: Manual Override (Code Update)**

If you want a UI option, I can add a configuration option to override the backend URL.

