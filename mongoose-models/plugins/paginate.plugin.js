/* eslint-disable no-param-reassign */

const paginate = (schema) => {
  /**
   * @typedef {Object} QueryResult
   * @property {Document[]} results - Results found
   * @property {number} page - Current page
   * @property {number} limit - Maximum number of results per page
   * @property {number} totalPages - Total number of pages
   * @property {number} totalResults - Total number of documents
   */
  /**
   * Query for documents with pagination
   * @param {Object} [filter] - Mongo filter
   * @param {Object} [options] - Query options
   * @param {string} [options.sortBy] - Sorting criteria using the format: sortField:(desc|asc). Multiple sorting criteria should be separated by commas (,)
   * @param {string} [options.populate] - Populate data fields. Hierarchy of fields should be separated by (.). Multiple populating criteria should be separated by commas (,)
   * @param {number} [options.pageSize] - Maximum number of results per page (default = 10)
   * @param {number} [options.pageNumber] - Current page (default = 1)
   * @param {number} [options.select] - select fields
   * @returns {Promise<QueryResult>}
   */
  schema.statics.paginate = async function (filter, options) {
    let sort = "";
    if (options.sortBy) {
      const sortingCriteria = [];
      options.sortBy.split(",").forEach((sortOption) => {
        const [key, order] = sortOption.split(":");
        sortingCriteria.push((order === "desc" ? "-" : "") + key);
      });
      sort = sortingCriteria.join(" ");
    } else {
      sort = "createdAt";
    }

    const limit =
      options.pageSize && parseInt(options.pageSize, 10) > 0
        ? parseInt(options.pageSize, 10)
        : 10;
    const page =
      options.pageNumber && parseInt(options.pageNumber, 10) > 0
        ? parseInt(options.pageNumber, 10)
        : 1;
    const skip = (page - 1) * limit;

    const countPromise = this.countDocuments(filter).exec();
    let docsPromise = this.find(filter, options.select)
      .sort(sort)
      .skip(skip)
      .limit(limit).lean();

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

    docsPromise = docsPromise.exec();

    if (!options.paginationNotNeeded) {
      return Promise.all([countPromise, docsPromise]).then((values) => {
        const [totalResults, results] = values;
        const totalPages = Math.ceil(totalResults / limit);
        const result = {
          results,
          page,
          limit,
          totalPages,
          totalResults,
        };
        return Promise.resolve(result);
      });
    } else {
      return Promise.all([docsPromise]).then((values) => {
        const [results] = values;
        const result = {
          results,
        };
        return Promise.resolve(result);
      });
    }
  };
};

module.exports = paginate;
