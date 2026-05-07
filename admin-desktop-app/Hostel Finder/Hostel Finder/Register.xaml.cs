using Hostel_finder.Models;
using System;
using System.Linq;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;

namespace Hostel_Finder
{
    public partial class Register : Window
    {
        public Register()
        {
            InitializeComponent();
        }

        private async void Register_Click(object sender, RoutedEventArgs e)
        {
            var client = SupabaseClientProvider.GetClient();
            var email = txtEmail.Text;
            var password = txtPassword.Password;
            var confirmPassword = txtConfPassword.Password;

            if (password != confirmPassword)
            {
                MessageBox.Show("Passwords do not match!");
                return;
            }

            try
            {
                var result = await client.Auth.SignUp(email, password);

                if (result?.User != null)
                {
                    MessageBox.Show($"Registration successful for {result.User.Email}. Please check your email to confirm.");
                    var loginWindow = new LoginWindow();
                    loginWindow.Show();
                    this.Close();
                }
                else
                {
                    MessageBox.Show("Registration failed. Supabase did not return a user object.");
                }
            }
            catch (Exception ex)
            {
                // Log the full error so you can see what Supabase is saying
                MessageBox.Show($"Supabase error: {ex.Message}");
            }
        }


        private void txtEmail_TextChanged(object sender, TextChangedEventArgs e)
        {
            if (string.IsNullOrWhiteSpace(txtEmail.Text) || txtEmail.Text.Contains("@"))
            {
                lblEmailErr.Visibility = Visibility.Hidden;
            }
            else
            {
                lblEmailErr.Visibility = Visibility.Visible;
            }
        }

        private void txtPassword_PasswordChanged(object sender, RoutedEventArgs e)
        {
            string password = txtPassword.Password;
            int score = 0;

            if (string.IsNullOrEmpty(password))
            {
                lblPasswordStrength.Visibility = Visibility.Hidden;
                UpdateStrengthLabel("Empty", Brushes.Gray);
                return;
            }
            else
            {
                lblPasswordStrength.Visibility = Visibility.Visible;
            }

            // 1. Length check
            if (password.Length >= 8) score++;
            if (password.Length >= 12) score++;

            // 2. Contains digit
            if (password.Any(char.IsDigit)) score++;

            // 3. Contains mixed case (Upper & Lower)
            if (password.Any(char.IsUpper) && password.Any(char.IsLower)) score++;

            // 4. Contains special character
            if (password.Any(ch => !char.IsLetterOrDigit(ch))) score++;

            // Update UI based on score
            switch (score)
            {
                case 0:
                case 1:
                    UpdateStrengthLabel("Very Weak", Brushes.Red);
                    break;
                case 2:
                    UpdateStrengthLabel("Weak", Brushes.Orange);
                    break;
                case 3:
                    UpdateStrengthLabel("Medium", Brushes.Gold);
                    break;
                case 4:
                    UpdateStrengthLabel("Strong", Brushes.Green);
                    break;
                case 5:
                    UpdateStrengthLabel("Very Strong", Brushes.DarkGreen);
                    break;
            }
        }

        private void UpdateStrengthLabel(string text, Brush color)
        {
            lblPasswordStrength.Content = $"Strength: {text}";
            lblPasswordStrength.Foreground = color;
            lblPassword.Visibility = Visibility.Visible;
        }

        private void txtConfPassword_PasswordChanged(object sender, RoutedEventArgs e)
        {
            string password = txtPassword.Password;
            string confirmPassword = txtConfPassword.Password;

            if (string.IsNullOrEmpty(confirmPassword))
            {
                lblConfPasswordErr.Visibility = Visibility.Hidden;
                return;
            }
            else if(password != confirmPassword)
            {
                lblConfPasswordErr.Content = "Passwords do not match!";
                lblConfPasswordErr.Foreground = Brushes.Red;
                lblConfPasswordErr.Visibility = Visibility.Visible;
            }
            else
            {
                lblConfPasswordErr.Content = "Passwords match.";
                lblConfPasswordErr.Foreground = Brushes.Green;
                lblConfPasswordErr.Visibility = Visibility.Visible;
            }
        }


        private void btnRegister_Click_1(object sender, RoutedEventArgs e)
        {
            Register_Click(sender, e);
        }
    }
}
