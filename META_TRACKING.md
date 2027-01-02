# Meta Lead tracking

One saved enquiry, from any form, is one Meta **Lead** event. It is sent twice and counted once:

1. **Pixel**, in the browser (`trackMetaLead` in `lib/meta-pixel.ts`), after the CRM or the Google Sheet has stored the enquiry.
2. **Conversions API**, from the server (`lib/meta-capi.ts`, called by `app/api/leads/route.ts`), for visitors whose browser blocks the Pixel.

Both use the event name `Lead` and the enquiry's lead ID as event ID, so Meta keeps one. A click on Submit, a failed captcha or an enquiry that could not be saved sends nothing. `PageView` is separate.

The Pixel loads only on `atlasmentor.com` and its subdomains (`META_PIXEL_HOSTS`), so localhost and Vercel previews send no browser events. The server sends from them only with a test event code.

The server sends name, phone and email only as SHA-256 hashes, plus the visitor's IP address, browser and Meta cookies (`_fbp`, `_fbc`).

## Environment variables (Vercel, Production)

| Name | Value |
|---|---|
| `META_CAPI_ACCESS_TOKEN` | Events Manager › the dataset › Settings › Conversions API › Generate access token. Secret: mark it Sensitive and never commit it. Without it only the Pixel's Lead is sent. |
| `META_TEST_EVENT_CODE` | Only while testing: the code shown under Test events. Remove it afterwards. |

Redeploy after changing either.

## Testing

1. Set both variables and redeploy.
2. Events Manager › the dataset › **Test events**: open `https://atlasmentor.com` from there, so browser events show too.
3. Send one enquiry. Two `Lead` rows appear, one **Browser** and one **Server**, with the same event ID; one is marked **Deduplicated**.
4. Remove `META_TEST_EVENT_CODE` and redeploy.

The server's result is in the Vercel logs: `[meta] id=… event=Lead attempt=1 status=sent`.
