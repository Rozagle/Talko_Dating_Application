export const validate = (schema, source = 'body') => (req, res, next) => {
  try {
    schema.parse(req[source]); 
    next();
  } catch (error) {
    res.status(400).json({
      message: "Validation error",
      errors: error.errors.map(err => ({
        field: err.path[0],
        message: err.message
      }))
    });
  }
};