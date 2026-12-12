# cURL Cheat Sheet

If you work with websites, APIs, or web security, sooner or later you will end up typing `curl` into a terminal. cURL (client URL) is a command-line tool that sends web requests and shows you exactly what the server sends back. It skips the rendering and the clicking, so you see the raw request and response, and it drops straight into scripts and automation.

## 1. Basics

|   |   |   |
|---|---|---|
|Goal|Command|Notes|
|Simple GET request|`curl http://info.cern.ch/`|Prints raw HTML. cURL does not render pages|
|Save with remote filename|`curl -O http://info.cern.ch/index.html`|Capital `-O`|
|Save with your own filename|`curl -o page.html http://info.cern.ch/`|Lowercase `-o`|
|Silent mode (no progress)|`curl -s -O http://info.cern.ch/index.html`|Hides the status table|
|Quick help|`curl -h`|Short help. Use `curl --help all` for everything|
|Help for a category|`curl -h http`|Example: `--help category`|
|Full manual|`man curl`|Detailed documentation|

## 2. Viewing Requests and Responses

|   |   |   |
|---|---|---|
|Flag|Meaning|Example|
|`-v`|Verbose: full request and response (`>` request, `<` response)|`curl -v http://<SERVER_IP>:<PORT>/`|
|`-vvv`|Even more verbose output|`curl -vvv http://<SERVER_IP>:<PORT>/`|
|`-i`|Include response headers plus body|`curl -i http://<SERVER_IP>:<PORT>/`|
|`-I`|Send a HEAD request, show only headers|`curl -I https://www.inlanefreight.com`|

**Key difference:** `-I` sends a HEAD request (headers only). `-i` sends whatever request you specify and prints headers and body.

## 3. Setting Headers and Common Request Options

|   |   |   |
|---|---|---|
|Flag|Meaning|Example|
|`-H`|Set any header. Repeat for multiple headers|`curl -H 'Authorization: Basic YWRtaW46YWRtaW4=' http://<SERVER_IP>:<PORT>/`|
|`-A`|Set the User-Agent|`curl https://www.inlanefreight.com -A 'Mozilla/5.0'`|
|`-b`|Send a cookie|`curl -b 'PHPSESSID=c1nsa6op7vtk7kdis7bcnbadf1' http://<SERVER_IP>:<PORT>/`|
|`-H 'Cookie: ...'`|Send a cookie as a header|`curl -H 'Cookie: PHPSESSID=c1nsa6op7vtk7kdis7bcnbadf1' http://<SERVER_IP>:<PORT>/`|
|`-L`|Follow redirects|`curl -L -X POST -d 'username=admin&password=admin' http://<SERVER_IP>:<PORT>/`|
|`-k`|Skip SSL certificate check (invalid or self-signed certificates)|`curl -k https://www.inlanefreight.com`|

Tip: use `-v` or `-I` after `-A` to confirm your User-Agent really changed.

## 4. Authentication

|   |   |
|---|---|
|Method|Command|
|Basic auth with `-u`|`curl -u admin:admin http://<SERVER_IP>:<PORT>/`|
|Basic auth in the URL|`curl http://admin:admin@<SERVER_IP>:<PORT>/`|
|Manual Authorization header|`curl -H 'Authorization: Basic YWRtaW46YWRtaW4=' http://<SERVER_IP>:<PORT>/`|
|Cookie-based session|`curl -b 'PHPSESSID=<value>' http://<SERVER_IP>:<PORT>/`|

**How to recognize each type**

|   |   |
|---|---|
|Sign|Meaning|
|`401 Unauthorized` or `401 Authorization Required`|You need credentials|
|`WWW-Authenticate: Basic realm="..."`|The page uses Basic HTTP auth|
|`Authorization: Basic YWRtaW46YWRtaW4=`|Base64 of `admin:admin` (not encryption)|
|`Authorization: Bearer <token>`|Modern token auth such as JWT|
|`Set-Cookie: PHPSESSID=...` in a login response|Login succeeded and the server issued a session cookie|

## 5. HTTP Methods

Use `-X` to choose the method.

|   |   |   |
|---|---|---|
|Method|Purpose|Example|
|GET|Read data (default method)|`curl http://<SERVER_IP>:<PORT>/search.php?search=le`|
|POST|Send or create data|`curl -X POST -d 'username=admin&password=admin' http://<SERVER_IP>:<PORT>/`|
|PUT|Update an entire entry|`curl -X PUT http://<SERVER_IP>:<PORT>/api.php/city/london -d '{"city_name":"New_HTB_City", "country_name":"HTB"}' -H 'Content-Type: application/json'`|
|PATCH|Partially update an entry|Same as PUT, with only the changed fields|
|DELETE|Remove an entry|`curl -X DELETE http://<SERVER_IP>:<PORT>/api.php/city/New_HTB_City`|
|HEAD|Headers only|`curl -I <URL>`|
|OPTIONS|Ask which methods the server accepts|`curl -X OPTIONS <URL> -i`|

Notes:

- `-d` automatically makes the request a POST, so `-X POST` is optional when using `-d`.
- For JSON data, always add `-H 'Content-Type: application/json'`.

## 6. Sending Data (`-d`)

|   |   |
|---|---|
|Data type|Command|
|Form data|`curl -d 'username=admin&password=admin' http://<SERVER_IP>:<PORT>/`|
|JSON data|`curl -X POST http://<SERVER_IP>:<PORT>/api.php/city/ -d '{"city_name":"HTB_City", "country_name":"HTB"}' -H 'Content-Type: application/json'`|

## 7. CRUD API Cheat Sheet

|   |   |   |
|---|---|---|
|Operation|HTTP method|Command|
|Create|POST|`curl -X POST http://<SERVER_IP>:<PORT>/api.php/city/ -d '{"city_name":"HTB_City","country_name":"HTB"}' -H 'Content-Type: application/json'`|
|Read one|GET|`curl -s http://<SERVER_IP>:<PORT>/api.php/city/london \| jq`|
|Read by search term|GET|`curl -s http://<SERVER_IP>:<PORT>/api.php/city/le \| jq`|
|Read all|GET|`curl -s http://<SERVER_IP>:<PORT>/api.php/city/ \| jq`|
|Update|PUT|`curl -X PUT http://<SERVER_IP>:<PORT>/api.php/city/london -d '{"city_name":"New_HTB_City","country_name":"HTB"}' -H 'Content-Type: application/json'`|
|Delete|DELETE|`curl -X DELETE http://<SERVER_IP>:<PORT>/api.php/city/New_HTB_City`|

URL pattern: `/api.php/<table>/<row>`. Pretty-print JSON by piping to `jq` and add `-s` to hide progress output.

## 8. Copying Requests from Browser DevTools

|   |   |
|---|---|
|Step|How|
|Open DevTools Network tab|`CTRL+SHIFT+E` (Firefox)|
|Clear old requests|Click the trash icon|
|Copy as cURL|Right-click the request, then Copy, then Copy as cURL|
|Copy as Fetch (JavaScript)|Right-click the request, then Copy, then Copy as Fetch|
|Open the JS Console to run Fetch|`CTRL+SHIFT+K`|

The copied command contains every header. You can usually delete most of them and keep only the necessary ones (for example `Authorization` or `Cookie`).

## 9. Important Flag Quick Reference

|   |   |   |
|---|---|---|
|Flag|Long form|Meaning|
|`-A`|`--user-agent`|Set User-Agent|
|`-b`|`--cookie`|Send cookies|
|`-d`|`--data`|POST data|
|`-h`|`--help`|Help menu|
|`-H`|`--header`|Custom header|
|`-i`|`--include`|Show response headers plus body|
|`-I`|`--head`|HEAD request, headers only|
|`-k`|`--insecure`|Skip SSL certificate check|
|`-L`|`--location`|Follow redirects|
|`-o`|`--output`|Save to a file with your own name|
|`-O`|`--remote-name`|Save using the remote filename|
|`-s`|`--silent`|Hide progress and status|
|`-u`|`--user`|Username and password (`user:pass`)|
|`-v`|`--verbose`|Show request and response details|
|`-X`|`--request`|Set the HTTP method|

## 10. Easy-to-Confuse Flags

|   |   |
|---|---|
|Pair|Difference|
|`-h` vs `-H`|`-h` is help. `-H` sets a header|
|`-i` vs `-I`|`-i` shows headers plus body. `-I` is a HEAD request with headers only|
|`-o` vs `-O`|`-o` lets you name the file. `-O` keeps the remote name|
|`-b` vs `-c`|`-b` sends cookies. `-c` saves received cookies to a file|
|`-s` vs `-S`|`-s` is silent. Add `-S` to still show errors (`-sS`)|

## 11. Bonus Flags Worth Knowing

These were not covered in the module, but they are very commonly used.

|   |   |   |
|---|---|---|
|Flag|Meaning|Example|
|`-c file`|Save cookies to a file|`curl -c cookies.txt -d 'user=a&pass=b' <URL>`|
|`-b file`|Load cookies from a file|`curl -b cookies.txt <URL>`|
|`-e`|Set the Referer header|`curl -e 'https://google.com' <URL>`|
|`-F`|Upload a file or multipart form|`curl -F 'file=@shell.txt' <URL>`|
|`--data-urlencode`|URL-encode POST data|`curl --data-urlencode 'q=hello world' <URL>`|
|`-x`|Use a proxy (for example Burp)|`curl -x http://127.0.0.1:8080 <URL>`|
|`-w '%{http_code}'`|Print only the status code|`curl -s -o /dev/null -w '%{http_code}' <URL>`|
|`--compressed`|Request gzip and decompress automatically|`curl --compressed <URL>`|
|`-m`|Set a timeout in seconds|`curl -m 10 <URL>`|


## 12. IMP

- **v** = verbose, **i** = include headers, **I** = Head only
- **o** = own name, **O** = Original name
- **H** = Header, **A** = Agent, **b** = cookie (think "biscuit"), **u** = user
- **X** = choose the method, **d** = data, **k** = skip the certificate check
- **s** = silent, **L** = follow the Link (redirect)
