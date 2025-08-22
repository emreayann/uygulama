import { useState } from 'react'
import { Formik, Form, Field, ErrorMessage } from 'formik'
import * as Yup from 'yup'
import { authAPI } from './services/api'
import { FaUser, FaEye, FaEyeSlash, FaCheckCircle, FaTimesCircle, FaInfoCircle } from 'react-icons/fa'
import './App.css'

const LoginSchema = Yup.object().shape({
  username: Yup.string().required('Kullanıcı adı gereklidir'),
  password: Yup.string().required('Şifre gereklidir'),
  rememberMe: Yup.boolean()
});

function App() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleLogin = async (values, { setSubmitting, resetForm }) => {
    setIsLoading(true)
    setError('')
    setSuccess('')
    
    try {
      const response = await authAPI.login(values)
      
      if (response.data.token) {
        localStorage.setItem('token', response.data.token)
        localStorage.setItem('user', JSON.stringify(response.data.user))
      }
      
      if (values.rememberMe) {
        localStorage.setItem('rememberedUser', JSON.stringify({ username: values.username }))
      } else {
        localStorage.removeItem('rememberedUser')
      }
      
      setSuccess(response.data.message)
      resetForm()
      
    } catch (err) {
      setError(err.response?.data?.message || 'Giriş başarısız!')
    } finally {
      setIsLoading(false)
      setSubmitting(false)
    }
  }

  const showTestCredentials = () => {
    alert(`Test Kullanıcı Bilgileri:

Kullanıcı Adı: admin
Şifre: 123456

Kullanıcı Adı: user  
Şifre: 123456

Kullanıcı Adı: test
Şifre: 123456`)
  }

  return (
    <div className="min-h-screen bg-blue-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-sm">
        <div className="bg-blue-500 text-white text-center py-3 rounded-t-lg">
          <h1 className="text-lg font-bold uppercase tracking-wider">USER LOGIN</h1>
        </div>
        
        <div className="p-6">
          <div className="flex justify-center mb-6">
            <div className="bg-gray-300 rounded-lg p-3 w-16 h-16 flex items-center justify-center">
              <FaUser className="w-10 h-10 text-gray-700" />
            </div>
          </div>
          
          {success && (
            <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg text-sm flex items-center space-x-2">
              <FaCheckCircle className="text-green-600" />
              <span>{success}</span>
            </div>
          )}
          
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm flex items-center space-x-2">
              <FaTimesCircle className="text-red-600" />
              <span>{error}</span>
            </div>
          )}
          
          <div className="mb-4 text-center">
            <button
              type="button"
              onClick={showTestCredentials}
              className="text-blue-600 hover:text-blue-800 text-sm underline flex items-center justify-center space-x-1 mx-auto"
            >
              <FaInfoCircle className="w-4 h-4" />
              <span>Test Kullanıcı Bilgilerini Göster</span>
            </button>
          </div>
          
          <Formik
            initialValues={{ username: '', password: '', rememberMe: false }}
            validationSchema={LoginSchema}
            onSubmit={handleLogin}
          >
            {({ isSubmitting }) => (
              <Form className="space-y-5">
                <div className="relative">
                  <Field
                    name="username"
                    type="text"
                    placeholder="Username"
                    className="w-full px-4 py-3 pr-12 border border-gray-400 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                    <FaUser className="w-5 h-5 text-gray-700" />
                  </div>
                  <ErrorMessage name="username" component="div" className="text-red-500 text-sm mt-1" />
                </div>
                
                <div className="relative">
                  <Field
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    className="w-full px-4 py-3 pr-12 border border-gray-400 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-gray-700 hover:text-gray-900 transition-colors"
                    >
                      {showPassword ? <FaEyeSlash className="w-5 h-5" /> : <FaEye className="w-5 h-5" />}
                    </button>
                  </div>
                  <ErrorMessage name="password" component="div" className="text-red-500 text-sm mt-1" />
                </div>
                
                <div className="flex justify-between items-center text-gray-600 text-sm">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <Field
                      name="rememberMe"
                      type="checkbox"
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-400 rounded focus:ring-blue-500 focus:ring-2"
                    />
                    <span>Remember me</span>
                  </label>
                  <button type="button" className="hover:text-blue-600 transition-colors">
                    Forgot Password?
                  </button>
                </div>
                
                <button
                  type="submit"
                  disabled={isSubmitting || isLoading}
                  className={`w-full py-3 rounded-lg font-bold uppercase tracking-wider transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center justify-center space-x-2 ${
                    isSubmitting || isLoading
                      ? 'bg-gray-400 text-white cursor-not-allowed'
                      : 'bg-blue-900 text-white hover:bg-blue-800'
                  }`}
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Giriş Yapılıyor...</span>
                    </>
                  ) : (
                    <>
                      <FaUser className="w-4 h-4" />
                      <span>LOG IN</span>
                    </>
                  )}
                </button>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </div>
  )
}

export default App
