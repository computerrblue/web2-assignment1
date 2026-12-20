const { randomUUID } = require('crypto');
const { STUDENT, RESOURCE, BASE_PATH, FILTER_FIELD } = require('./config');
const { readAll, writeAll } = require('./storage');
const { validate, pickFields } = require('./validate');
const { HttpError, sendJson, sendNoContent, parseBody } = require('./utils');

function notFound(id) {
  return new HttpError(404, `Event with id '${id}' not found`);
}

async function findIndexOrFail(id) {
  const records = await readAll();
  const index = records.findIndex((record) => record.id === id);
  if (index === -1) {
    throw notFound(id);
  }
  return { records, index };
}

async function readValidBody(req, partial) {
  const body = await parseBody(req);
  const errors = validate(body, { partial });
  if (errors.length > 0) {
    throw new HttpError(400, 'Validation failed', errors);
  }
  return pickFields(body);
}

async function getInfo({ res }) {
  sendJson(res, 200, {
    data: {
      name: STUDENT.fullName,
      group: STUDENT.group,
      variant: STUDENT.variant,
      resource: RESOURCE,
      endpoints: [
        'GET /',
        `GET ${BASE_PATH}`,
        `GET ${BASE_PATH}?${FILTER_FIELD}=<value>`,
        `GET ${BASE_PATH}/:id`,
        `POST ${BASE_PATH}`,
        `PUT ${BASE_PATH}/:id`,
        `PATCH ${BASE_PATH}/:id`,
        `DELETE ${BASE_PATH}/:id`,
      ],
    },
  });
}

async function listRecords({ res, query }) {
  let records = await readAll();

  const filterValue = query.get(FILTER_FIELD);
  if (filterValue !== null) {
    const wanted = filterValue.toLowerCase();
    records = records.filter(
      (record) => String(record[FILTER_FIELD]).toLowerCase() === wanted
    );
  }

  sendJson(res, 200, { count: records.length, data: records });
}

async function getRecord({ res, params }) {
  const { records, index } = await findIndexOrFail(params.id);
  sendJson(res, 200, { data: records[index] });
}

async function createRecord({ req, res }) {
  const fields = await readValidBody(req, false);
  const now = new Date().toISOString();
  const record = { id: randomUUID(), ...fields, createdAt: now, updatedAt: now };

  const records = await readAll();
  records.push(record);
  await writeAll(records);

  sendJson(res, 201, { data: record }, { Location: `${BASE_PATH}/${record.id}` });
}

async function replaceRecord({ req, res, params }) {
  const { records, index } = await findIndexOrFail(params.id);
  const fields = await readValidBody(req, false);
  const old = records[index];

  const updated = {
    id: old.id,
    ...fields,
    createdAt: old.createdAt,
    updatedAt: new Date().toISOString(),
  };
  records[index] = updated;
  await writeAll(records);

  sendJson(res, 200, { data: updated });
}

async function updateRecord({ req, res, params }) {
  const { records, index } = await findIndexOrFail(params.id);
  const fields = await readValidBody(req, true);
  const old = records[index];

  const updated = {
    ...old,
    ...fields,
    updatedAt: new Date().toISOString(),
  };
  records[index] = updated;
  await writeAll(records);

  sendJson(res, 200, { data: updated });
}

async function deleteRecord({ res, params }) {
  const { records, index } = await findIndexOrFail(params.id);
  records.splice(index, 1);
  await writeAll(records);

  sendNoContent(res);
}

module.exports = {
  getInfo,
  listRecords,
  getRecord,
  createRecord,
  replaceRecord,
  updateRecord,
  deleteRecord,
};
