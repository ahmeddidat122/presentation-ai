# Configuration Guide - Cross-Server Setup

## **Quick Setup for Different Servers**

### **Option 1: Environment Variable (Recommended for Production)**

1. **Create `.env` file** in `frontend/` directory:
```env
REACT_APP_API_URL=http://192.168.10.214:8000
```

2. **Replace with your actual backend IP/domain**

3. **Restart frontend**:
```bash
npm start
```

✅ This is the **recommended method** for production.

---

### **Option 2: Browser Console (Quick Testing)**

If you need to quickly change the backend URL without restarting:

1. Open browser console (F12)
2. Run:
```javascript
localStorage.setItem('API_BASE_URL', 'http://192.168.10.214:8000');
location.reload();
```

3. Replace `192.168.10.214` with your backend IP

✅ Useful for testing different backends quickly.

---

### **Option 3: Auto-Detection (Default)**

If frontend and backend are on the **same server** (different ports):

- Frontend: `http://192.168.10.213:3000`
- Backend: `http://192.168.10.213:8000`

✅ **No configuration needed** - works automatically!

---

## **Priority Order**

The system checks in this order:

1. ✅ **Environment Variable** (`REACT_APP_API_URL`) - Highest priority
2. ✅ **LocalStorage** (`API_BASE_URL`) - Runtime override
3. ✅ **Auto-Detection** - Same hostname, port 8000
4. ✅ **Fallback** - localhost:8000

---

## **Verification**

After configuration, check browser console for:
```
API Request: POST http://YOUR_BACKEND_IP:8000/generate-presentation/
```

Should show the correct backend URL.

---

## **Troubleshooting**

### **Still getting connection errors?**

1. **Check backend is running:**
   ```bash
   # Should see "Application startup complete"
   ```

2. **Check backend is accessible:**
   ```bash
   curl http://BACKEND_IP:8000/health
   # Should return: {"status":"healthy"}
   ```

3. **Check firewall:**
   - Port 8000 must be open on backend server
   - Backend must bind to `0.0.0.0` (not just localhost)

4. **Check browser console:**
   - Look for detailed error messages
   - Error will show the attempted URL

---

## **Examples**

### **Example 1: Same Server**
- Frontend: `http://192.168.10.213:3000`
- Backend: `http://192.168.10.213:8000`
- **Action**: None needed ✅

### **Example 2: Different Servers**
- Frontend: `http://192.168.10.213:3000`
- Backend: `http://192.168.10.214:8000`
- **Action**: Set `REACT_APP_API_URL=http://192.168.10.214:8000` in `.env` ✅

### **Example 3: Different Domain**
- Frontend: `http://frontend.example.com`
- Backend: `http://api.example.com:8000`
- **Action**: Set `REACT_APP_API_URL=http://api.example.com:8000` in `.env` ✅

---

## **Backend Configuration**

Make sure backend is started with:
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

The `--host 0.0.0.0` is **critical** for accepting connections from other servers.

---

## **Security Note**

For production, consider:
- Using HTTPS
- Restricting CORS to specific origins
- Using environment-specific configuration files

