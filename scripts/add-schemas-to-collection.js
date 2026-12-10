// Copies every file from the schemas/ folder into the collection variables.
// Why: Postman tests cannot read files from my computer, but they can read collection variables.
// So schemas/ is the one place I edit schemas, and this script keeps the collection up to date.

const fs = require('fs');
const path = require('path');

const collectionFile = path.join(__dirname, '..', 'collection', 'dummyjson-api-tests.postman_collection.json');
const schemasFolder = path.join(__dirname, '..', 'schemas');

// file name -> variable name used in the tests
const schemaFiles = {
  'post.schema.json': 'postSchema',
  'posts-list.schema.json': 'postsListSchema',
  'user.schema.json': 'userSchema',
  'comments.schema.json': 'commentsSchema',
  'created-post.schema.json': 'createdPostSchema'
};

const collection = JSON.parse(fs.readFileSync(collectionFile, 'utf8'));

for (const [fileName, variableName] of Object.entries(schemaFiles)) {
  const schema = JSON.parse(fs.readFileSync(path.join(schemasFolder, fileName), 'utf8'));
  const variable = collection.variable.find(v => v.key === variableName);
  variable.value = JSON.stringify(schema);
  console.log('Added ' + fileName + ' as {{' + variableName + '}}');
}

fs.writeFileSync(collectionFile, JSON.stringify(collection, null, 2) + '\n');
