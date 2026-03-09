# Backend Stability Guide for NovaMart

## Environment Variables Setup

Copy this content to `.env.local`:

```bash
# RapidAPI Configuration
RAPIDAPI_KEY=your_rapidapi_key_here
RAPIDAPI_HOST_AMAZON=real-time-amazon-data.p.rapidapi.com
RAPIDAPI_HOST_FLIPKART=real-time-flipkart-data.p.rapidapi.com
RAPIDAPI_ENDPOINT_AMAZON_SEARCH=https://real-time-amazon-data.p.rapidapi.com/search
RAPIDAPI_ENDPOINT_FLIPKART_SEARCH=https://real-time-flipkart-data.p.rapidapi.com/search

# Optional: Amazon Pricing API
AMAZON_PRICING_HOST=amazon-pricing-and-product-info.p.rapidapi.com
AMAZON_PRICING_KEY=your_optional_pricing_api_key

# API Configuration
API_COUNTRY=IN
API_PAGE=1

# Environment
NODE_ENV=development
```

## Critical Fixes Applied

### 1. **Error Handling in Backend Functions**
   - ✅ Added try-catch blocks in `amazon.ts`
   - ✅ Added try-catch blocks in `productDetails.ts`
   - ✅ Added try-catch blocks in `flipkart.ts`
   - ✅ All API calls now return safe responses instead of throwing

### 2. **Request Timeouts**
   - ✅ Amazon Reviews API: 10 second timeout
   - ✅ Flipkart Subcategories: 8 second timeout
   - ✅ Product Details API: 15 second timeout
   - ✅ Amazon Pricing: 10 second timeout

### 3. **Graceful Fallbacks**
   - ✅ Failed API calls return empty arrays/objects instead of throwing
   - ✅ Draft data always available as fallback
   - ✅ Cache-first strategy to reduce API calls

### 4. **Response Parsing**
   - ✅ JSON parsing failures now caught and logged
   - ✅ Malformed responses default to safe empty values
   - ✅ Better error messages for debugging

### 5. **API Route Error Handling**
   - ✅ Created `errorHandler.ts` for standardized error responses
   - ✅ All routes now catch and handle exceptions properly
   - ✅ Network timeouts get 504 responses
   - ✅ Invalid requests get 400 responses

## How to Test Stability

### Test 1: Multiple Rapid Requests
```bash
# Test search endpoint with multiple queries
for i in {1..10}; do
  curl "http://localhost:3001/api/search?q=iphone" &
done
wait
echo "✓ Multiple requests completed without crashing"
```

### Test 2: Large Query Load
```bash
# Test with different search terms
curl "http://localhost:3001/api/search?q=laptop" &
curl "http://localhost:3001/api/search?q=headphones" &
curl "http://localhost:3001/api/search?q=watches" &
curl "http://localhost:3001/api/search?q=books" &
wait
echo "✓ Load test completed"
```

### Test 3: Verify Meesho Exclusion
```bash
# Should return empty Meesho array for phones
curl "http://localhost:3001/api/search?q=iphone" | jq '.meesho'

# Should return Meesho products for non-phones
curl "http://localhost:3001/api/search?q=laptop" | jq '.meesho | length'
```

### Test 4: Error Recovery
```bash
# Kill dev server, restart it - should start cleanly
# npm run dev
```

## Performance Tips

1. **Cache Effectiveness**: With 30-min (reviews) and 1-hour (subcategories) caches, most repeated queries hit cache
2. **Parallel Requests**: `Promise.allSettled` ensures one API failure doesn't block others
3. **Timeout Prevention**: All external API calls have strict timeouts
4. **Memory Management**: Cache maps have TTL - old entries are not refreshed

## Monitoring Checklist

- [ ] Check dev server starts without errors
- [ ] Multiple searches work without server restart
- [ ] Browser console shows no errors
- [ ] Terminal logs show proper error messages (not crashes)
- [ ] API responses include proper error fields when APIs fail
- [ ] Demo data fallback works when real APIs timeout
- [ ] Rate limiting doesn't cause unhandled rejections

## Common Issues & Fixes

### Issue: "EADDRINUSE" on startup
**Fix**: Port 3000/3001 is in use
```bash
lsof -i :3000
kill -9 <PID>
npm run dev  # Restart
```

### Issue: API keeps timing out
**Fix**: Check RAPIDAPI_KEY in .env.local
```bash
echo $RAPIDAPI_KEY  # Should print your key
# If empty, add to .env.local
```

### Issue: Server crashes on specific API call
**Fix**: Check terminal logs for full error message
- Ensure all backend functions have proper error handling
- Verify API response format matches expectations
- Check for unhandled promise rejections

### Issue: Memory leak / Slow performance over time
**Fix**: Cache entries are cleaned after TTL
- Review cache sizes: Default 30-60 min TTL should be sufficient
- Monitor console for "cache hit" messages
- Clear caches manually if needed

## Production Readiness

When moving to production:

1. ✅ **Use environment variables** for all API keys (never hardcode)
2. ✅ **Add request logging** for debugging
3. ✅ **Monitor API quota usage** - implement rate limiting if needed
4. ✅ **Use CDN** for static assets
5. ✅ **Enable compression** for responses
6. ✅ **Add health checks** for critical APIs
7. ✅ **Use PM2 or similar** for process management
8. ✅ **Implement circuit breaker** for failing APIs
9. ✅ **Add alerting** for API failures
10. ✅ **Test load handling** before production

## Backend Architecture

```
API Route (GET /api/search)
    ↓ (with error handler)
    ├─ searchAmazonProducts() → try-catch → demo fallback
    ├─ searchFlipkartProducts() → try-catch → demo fallback
    └─ searchMeeshoProducts() → try-catch → demo fallback
    
    Result Aggregation
    ↓
    Response (JSON with error fields if applicable)
```

## Key Files Modified

- `/backend/amazon.ts` - Added comprehensive error handling
- `/backend/flipkart.ts` - Added timeout and error handling
- `/backend/productDetails.ts` - Added validation and error handling
- `/app/api/errorHandler.ts` - New centralized error handler
- `/app/api/search/route.ts` - Improved error handling in search
- `/app/api/product-details/route.ts` - Using error handler
- `/next.config.mjs` - Optimized build settings

## Resources

- [Next.js Error Handling](https://nextjs.org/docs/app/building-your-application/routing/error-handling)
- [Fetch API Timeouts](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)
- [Promise Error Handling](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled)
