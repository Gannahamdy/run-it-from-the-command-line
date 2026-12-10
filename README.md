# Run It From The Command Line — API tests with Newman

My API testing practice project. I wrote a **Postman collection** for the [DummyJSON](https://dummyjson.com) API, checked **5 responses with JSON Schema**, and run everything from the terminal with **one Newman command**.

![Newman report summary: 6 requests, 23 assertions, 0 failed](docs/report-summary.png)

## What is tested
| Request | Checks | Schema file |
|---|---|---|
| `GET /posts/1` | status 200, schema, id = 1 | `post.schema.json` |
| `GET /posts?limit=10` | status 200, schema, exactly 10 posts | `posts-list.schema.json` |
| `GET /users/1` | status 200, schema, id = 1 | `user.schema.json` |
| `GET /posts/1/comments` | status 200, schema, every comment has postId 1 | `comments.schema.json` |
| `POST /posts/add` | status 201, schema, title is the one I sent | `created-post.schema.json` |
| `GET /posts/9999` | status 404, error message | — (negative test) |

Every request also checks that the response time is under 3 seconds.
**Total: 6 requests, 23 assertions.**

## Setup
You need **Node.js 18 or newer**. Check with `node -v`.

```bash
git clone https://github.com/Gannahamdy/run-it-from-the-command-line.git
cd run-it-from-the-command-line
npm install
```

## Run the tests (one command)
```bash
npm test
```

This runs:
```bash
newman run collection/dummyjson-api-tests.postman_collection.json --reporters cli,junit,htmlextra --reporter-junit-export reports/junit-report.xml --reporter-htmlextra-export reports/report.html
```

## Reports
| File | For who |
|---|---|
| `reports/junit-report.xml` | Machines: CI tools like Jenkins or GitHub Actions can read it |
| `reports/report.html` | People: open it in a browser to see every request and test |

## Project structure
```
collection/   Postman collection (you can import it into the Postman app)
schemas/      the 5 JSON Schema files
scripts/      add-schemas-to-collection.js
reports/      reports from the last run
package.json  the npm test command
```

## How the schemas get into the tests
Postman tests cannot read files from my computer. So before every run, `npm test` first runs
`scripts/add-schemas-to-collection.js` (the `pretest` script). It copies each file from `schemas/` into a
collection variable, for example `post.schema.json` → `{{postSchema}}`.

Inside the test I use it like this:
```javascript
pm.test("Response matches post schema", function () {
    const schema = JSON.parse(pm.collectionVariables.get("postSchema"));
    pm.response.to.have.jsonSchema(schema);
});
```

So I only edit schemas in the `schemas/` folder.

## Does the schema really catch problems?
I tested it. I changed `views` in `post.schema.json` from `integer` to `string` and ran `npm test`:
```
1.  AssertionError  Response matches post schema
                    data.views should be string
```
The run failed, as expected. Then I changed it back. A normal check like `pm.expect(json.id).to.eql(1)` would not notice if `views` changed type.

## Notes
- The project idea suggested JSONPlaceholder, but it did not open on my network, so I used DummyJSON. It has the same kind of data (posts, users, comments).
- DummyJSON does not really save the new post. `POST /posts/add` only returns it as if it was saved.

## What I learned
- One schema checks every field and its type at once. Writing one `expect` per field takes much longer and misses fields.
- `required` is important. Without it, a missing field still passes the schema.
- Running from the terminal means the tests can run anywhere, not only in the Postman app.
