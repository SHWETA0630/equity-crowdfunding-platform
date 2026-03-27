using System.Data;
using Microsoft.Data.SqlClient;

namespace EquityCrowdfunding.API.Data
{
    // This class is used to manage database connection setup
    public class DapperContext
    {
        // IConfiguration is used to read values from appsettings.json
        private readonly IConfiguration _configuration;

        // This will store the database connection string
        private readonly string _connectionString;

        // Constructor runs when this class is created
        public DapperContext(IConfiguration configuration)
        {
            // Store configuration (appsettings.json access)
            _configuration = configuration;

            // Read connection string from appsettings.json
            _connectionString = _configuration.GetConnectionString("DefaultConnection")!;
        }

        // This method creates and returns a new database connection
        public IDbConnection CreateConnection()
            => new SqlConnection(_connectionString);

        /*
        Important:
        - This does NOT open the connection permanently
        - It just creates a new connection object when needed
        - Each API request will use a new connection
        */
    }
}