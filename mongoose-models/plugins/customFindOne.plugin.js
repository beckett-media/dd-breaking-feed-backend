/* eslint-disable no-param-reassign */

const customFindOne = (schema) => {
  /**
   * @typedef {Object} QueryResult
   * @property {Document} result - Result found
   */
  /**
   * Query for documents with pagination
   * @param {Object} [id] - Mongo id
   * @param {Object} [options] - Query options
   * @param {string} [options.populate] - Populate data fields. Hierarchy of fields should be separated by (.). Multiple populating criteria should be separated by commas (,)
   * @param {number} [options.select] - select fields
   * @returns {Promise<QueryResult>}
   */
  schema.statics.customFindOne = async function (conditions, options) {
    let docsPromise = this.findOne(conditions, options.select);
    if (options.populate) {
      options.populate.split(",").forEach((populateOption) => {
        docsPromise = docsPromise.populate(
          populateOption
            .split(".")
            .reverse()
            .reduce((a, b) => ({ path: b, populate: a })),
          options.populateSelect?.[populateOption]
        );
      });
    }
    return docsPromise.exec();
  };
};

module.exports = customFindOne;
