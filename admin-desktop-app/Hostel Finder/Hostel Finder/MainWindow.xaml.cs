using Hostel_finder.Models;
using System.Text;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Data;
using System.Windows.Documents;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Navigation;
using System.Windows.Shapes;

namespace Hostel_Finder
{



    /// <summary>
    /// Interaction logic for MainWindow.xaml
    /// </summary>
    public partial class LoginWindow : Window
    {




        private async void Login_Click(object sender, RoutedEventArgs e)
        {
            var client = SupabaseClientProvider.GetClient();
            var email = txtEmail.Text;
            var password =txtPassword.Password;

            try
            {
                var session = await client.Auth.SignIn(email, password);
                if (session != null)
                {
                    MessageBox.Show("Login successful!");
                    //var dashboard = new DashboardPage();
                    //dashboard.Show();
                   // this.Close();
                }
                else
                {
                    MessageBox.Show("Login failed.");
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Error: {ex.Message}");
            }
        }

        public LoginWindow()
        {
            InitializeComponent();



        }

        private void TextBox_TextChanged(object sender, TextChangedEventArgs e)
        {

        }

        private void btnLogin_Click(object sender, RoutedEventArgs e)
        {
            Login_Click(sender, e);
        }

        private void Button_Click(object sender, RoutedEventArgs e)
        {
            Register win2 = new Register();
            win2.Show();
        }
    }
}