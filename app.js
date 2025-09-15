// Load environment variables from .env file
require('dotenv').config();

// Import mongoose for MongoDB interaction
const mongoose = require('mongoose');

// Connect to MongoDB using the URI from .env file
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));

// Define the Person schema with required fields and validators
const personSchema = new mongoose.Schema({
  name: { type: String, required: true }, // Name is required string
  age: Number, // Age is a number
  favoriteFoods: [String] // Array of strings for favorite foods
});

// Create the Person model from the schema
const Person = mongoose.model('Person', personSchema);

/**
 * Create and save a single person document
 * @param {Function} done - callback function (err, data)
 */
const createAndSavePerson = (done) => {
  // Create a new person instance
  const person = new Person({
    name: 'John Doe',
    age: 30,
    favoriteFoods: ['pizza', 'pasta']
  });

  // Save the person document to the database
  person.save((err, data) => {
    if (err) return done(err);
    done(null, data);
  });
};

/**
 * Create many people using Model.create()
 * @param {Array} arrayOfPeople - array of person objects
 * @param {Function} done - callback function (err, data)
 */
const createManyPeople = (arrayOfPeople, done) => {
  Person.create(arrayOfPeople, (err, data) => {
    if (err) return done(err);
    done(null, data);
  });
};

/**
 * Find all people with a given name
 * @param {String} personName - name to search for
 * @param {Function} done - callback function (err, data)
 */
const findPeopleByName = (personName, done) => {
  Person.find({ name: personName }, (err, data) => {
    if (err) return done(err);
    done(null, data);
  });
};

/**
 * Find one person who has a certain food in favoriteFoods
 * @param {String} food - food to search for
 * @param {Function} done - callback function (err, data)
 */
const findOneByFood = (food, done) => {
  Person.findOne({ favoriteFoods: food }, (err, data) => {
    if (err) return done(err);
    done(null, data);
  });
};

/**
 * Find a person by _id
 * @param {String} personId - _id to search for
 * @param {Function} done - callback function (err, data)
 */
const findPersonById = (personId, done) => {
  Person.findById(personId, (err, data) => {
    if (err) return done(err);
    done(null, data);
  });
};

/**
 * Find a person by _id, add "hamburger" to favoriteFoods, then save
 * @param {String} personId - _id to search for
 * @param {Function} done - callback function (err, data)
 */
const findEditThenSave = (personId, done) => {
  Person.findById(personId, (err, person) => {
    if (err) return done(err);
    if (!person) return done(new Error('Person not found'));

    person.favoriteFoods.push('hamburger');

    person.save((err, updatedPerson) => {
      if (err) return done(err);
      done(null, updatedPerson);
    });
  });
};

/**
 * Find a person by name and set age to 20, return updated document
 * @param {String} personName - name to search for
 * @param {Function} done - callback function (err, data)
 */
const findAndUpdate = (personName, done) => {
  Person.findOneAndUpdate(
    { name: personName },
    { age: 20 },
    { new: true },
    (err, updatedDoc) => {
      if (err) return done(err);
      done(null, updatedDoc);
    }
  );
};

/**
 * Delete one person by _id
 * @param {String} personId - _id to search for
 * @param {Function} done - callback function (err, data)
 */
const removeById = (personId, done) => {
  Person.findByIdAndRemove(personId, (err, removedDoc) => {
    if (err) return done(err);
    done(null, removedDoc);
  });
};

/**
 * Delete all people named "Mary"
 * @param {Function} done - callback function (err, data)
 */
const removeManyPeople = (done) => {
  Person.remove({ name: 'Mary' }, (err, result) => {
    if (err) return done(err);
    done(null, result);
  });
};

/**
 * Chain search query helpers to find people who like burritos,
 * sort by name, limit to 2 results, hide age field
 * @param {Function} done - callback function (err, data)
 */
const queryChain = (done) => {
  Person.find({ favoriteFoods: 'burritos' })
    .sort('name')
    .limit(2)
    .select('-age')
    .exec((err, data) => {
      if (err) return done(err);
      done(null, data);
    });
};

// Export all functions and Person model for external use
module.exports = {
  Person,
  createAndSavePerson,
  createManyPeople,
  findPeopleByName,
  findOneByFood,
  findPersonById,
  findEditThenSave,
  findAndUpdate,
  removeById,
  removeManyPeople,
  queryChain
};

// Demonstration code - uncomment to test functions
// Note: Make sure to set your MONGO_URI in .env file before running

console.log('Testing Mongoose functions...');

// Test createAndSavePerson
createAndSavePerson((err, data) => {
  if (err) return console.error('Error creating person:', err);
  console.log('Created person:', data);

  // Test createManyPeople
  const people = [
    { name: 'Alice', age: 25, favoriteFoods: ['pizza', 'salad'] },
    { name: 'Bob', age: 30, favoriteFoods: ['burger', 'fries'] },
    { name: 'Mary', age: 28, favoriteFoods: ['burritos', 'tacos'] }
  ];

  createManyPeople(people, (err, data) => {
    if (err) return console.error('Error creating many people:', err);
    console.log('Created people:', data);

    // Test findPeopleByName
    findPeopleByName('Alice', (err, data) => {
      if (err) return console.error('Error finding people by name:', err);
      console.log('Found people named Alice:', data);

      // Test findOneByFood
      findOneByFood('burritos', (err, data) => {
        if (err) return console.error('Error finding person by food:', err);
        console.log('Found person who likes burritos:', data);

        // Test queryChain
        queryChain((err, data) => {
          if (err) return console.error('Error in query chain:', err);
          console.log('Query chain results:', data);
        });
      });
    });
  });
});
