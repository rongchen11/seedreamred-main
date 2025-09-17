import React, { useState } from 'react'
import { Modal, Form, Input, Button, Tabs, message, Space } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useAuthStore } from '../../stores/useAuthStore'
import type { LoginCredentials, RegisterCredentials } from '../../types'

interface LoginModalProps {
  visible: boolean
  onClose: () => void
}

export const LoginModal: React.FC<LoginModalProps> = ({ visible, onClose }) => {
  const [activeTab, setActiveTab] = useState('login')
  const [loginForm] = Form.useForm()
  const [registerForm] = Form.useForm()
  
  const { login, register, isLoading } = useAuthStore()

  const handleLogin = async (values: LoginCredentials) => {
    const { success, error } = await login(values)
    
    if (success) {
      message.success('登录成功！获得1积分奖励')
      loginForm.resetFields()
      onClose()
    } else {
      message.error(error || '登录失败')
    }
  }

  const handleRegister = async (values: RegisterCredentials) => {
    const { success, error } = await register(values)
    
    if (success) {
      message.success('注册成功！获得10积分奖励')
      registerForm.resetFields()
      onClose()
    } else {
      message.error(error || '注册失败')
    }
  }

  const handleCancel = () => {
    loginForm.resetFields()
    registerForm.resetFields()
    onClose()
  }

  const loginFormContent = (
    <Form
      form={loginForm}
      name="login"
      onFinish={handleLogin}
      autoComplete="off"
      layout="vertical"
    >
      <Form.Item
        label="用户名"
        name="username"
        rules={[
          { required: true, message: '请输入用户名' },
          { min: 3, message: '用户名至少需要3个字符' }
        ]}
      >
        <Input 
          prefix={<UserOutlined />} 
          placeholder="请输入用户名" 
          size="large"
        />
      </Form.Item>

      <Form.Item
        label="密码"
        name="password"
        rules={[
          { required: true, message: '请输入密码' },
          { min: 6, message: '密码至少需要6个字符' }
        ]}
      >
        <Input.Password 
          prefix={<LockOutlined />} 
          placeholder="请输入密码" 
          size="large"
        />
      </Form.Item>

      <Form.Item className="mb-0">
        <Button 
          type="primary" 
          htmlType="submit" 
          loading={isLoading}
          size="large"
          className="w-full"
        >
          登录
        </Button>
      </Form.Item>
    </Form>
  )

  const registerFormContent = (
    <Form
      form={registerForm}
      name="register"
      onFinish={handleRegister}
      autoComplete="off"
      layout="vertical"
    >
      <Form.Item
        label="用户名"
        name="username"
        rules={[
          { required: true, message: '请输入用户名' },
          { min: 3, message: '用户名至少需要3个字符' },
          { max: 20, message: '用户名不能超过20个字符' },
          { pattern: /^[a-zA-Z0-9_\u4e00-\u9fa5]+$/, message: '用户名只能包含字母、数字、下划线和中文' }
        ]}
      >
        <Input 
          prefix={<UserOutlined />} 
          placeholder="请输入用户名" 
          size="large"
        />
      </Form.Item>

      <Form.Item
        label="密码"
        name="password"
        rules={[
          { required: true, message: '请输入密码' },
          { min: 6, message: '密码至少需要6个字符' },
          { max: 50, message: '密码不能超过50个字符' }
        ]}
      >
        <Input.Password 
          prefix={<LockOutlined />} 
          placeholder="请输入密码" 
          size="large"
        />
      </Form.Item>

      <Form.Item
        label="确认密码"
        name="confirmPassword"
        dependencies={['password']}
        rules={[
          { required: true, message: '请确认密码' },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue('password') === value) {
                return Promise.resolve()
              }
              return Promise.reject(new Error('两次输入的密码不一致'))
            },
          }),
        ]}
      >
        <Input.Password 
          prefix={<LockOutlined />} 
          placeholder="请再次输入密码" 
          size="large"
        />
      </Form.Item>

      <Form.Item className="mb-0">
        <Button 
          type="primary" 
          htmlType="submit" 
          loading={isLoading}
          size="large"
          className="w-full"
        >
          注册
        </Button>
      </Form.Item>
    </Form>
  )

  const tabItems = [
    {
      key: 'login',
      label: '登录',
      children: loginFormContent,
    },
    {
      key: 'register',
      label: '注册',
      children: (
        <div>
          <div className="mb-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
            🎁 注册即送10积分，每次登录额外获得1积分
          </div>
          {registerFormContent}
        </div>
      ),
    },
  ]

  return (
    <Modal
      title={
        <div className="text-center">
          <span className="text-lg font-semibold">
            {activeTab === 'login' ? '登录账户' : '注册账户'}
          </span>
        </div>
      }
      open={visible}
      onCancel={handleCancel}
      footer={null}
      width={400}
      centered
      destroyOnClose
    >
      <div className="py-4">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          centered
          size="large"
        />
      </div>
    </Modal>
  )
}
