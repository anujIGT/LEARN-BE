const checkGetApi = (req, res, next) => {
    if (req.method === 'GET') {
      console.log(`GET API called: ${req.originalUrl}`);
    }
    else {
      console.log(`POST API called: ${req.originalUrl}`);
    }
    next();
  };
  
  export default checkGetApi;