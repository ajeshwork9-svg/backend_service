export const validate =
  (schema) =>
  (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      // //console.log(result.error.issues);
      
      const errors = result.error.issues.map((err) => ({
        field: err.path.join("."),
        message: err.message,
      }));

      return res.status(400).json({
        message: "Invalid request data",
        errors: errors,
      });
    }

    req.body = result.data;
    next();
  };
