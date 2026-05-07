using Microsoft.Extensions.Configuration;
using Supabase;
using System.IO;

namespace Hostel_finder.Models
{
    public static class SupabaseClientProvider
    {
        private static Client _client;

        public static Client GetClient()
        {
            if (_client == null)
            {
                // 1. Build the configuration inside the method or a static constructor
                var config = new ConfigurationBuilder()
                    .SetBasePath(Directory.GetCurrentDirectory()) // Tells it where to look
                    .AddJsonFile("appsettings.json", optional: false, reloadOnChange: true)
                    .Build();

                // 2. Grab the strings
                string supabaseUrl = config["Supabase:Url"];
                string supabaseKey = config["Supabase:AnonKey"];

                // 3. Initialize the client (URL first, then Key)
                _client = new Client(supabaseUrl, supabaseKey);
                _client.InitializeAsync().Wait();
            }
            return _client;
        }
    }
}
