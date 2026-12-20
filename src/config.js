const STUDENT = {
  fullName: 'Amir Kudaibergen',
  group: 'SE-2536',
  studentIdLastDigit: 5,
  variant: 5,
};

const RESOURCE = 'events';
const BASE_PATH = `/api/${RESOURCE}`;
const FILTER_FIELD = 'city';

const PORT = Number(process.env.PORT) || 3000;

module.exports = { STUDENT, RESOURCE, BASE_PATH, FILTER_FIELD, PORT };
