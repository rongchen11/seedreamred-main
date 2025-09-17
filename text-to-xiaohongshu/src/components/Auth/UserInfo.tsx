import React from 'react'
import { Button, Dropdown, Space, Avatar, Badge } from 'antd'
import { UserOutlined, LogoutOutlined, CreditCardOutlined } from '@ant-design/icons'
import type { MenuProps } from 'antd'
import { useAuthStore } from '../../stores/useAuthStore'

interface UserInfoProps {
  onLoginClick: () => void
}

export const UserInfo: React.FC<UserInfoProps> = ({ onLoginClick }) => {
  const { user, isAuthenticated, logout, refreshUser } = useAuthStore()

  const handleLogout = () => {
    logout()
  }

  const handleRefresh = async () => {
    await refreshUser()
  }

  if (!isAuthenticated || !user) {
    return (
      <Button 
        type="primary" 
        icon={<UserOutlined />}
        onClick={onLoginClick}
      >
        登录
      </Button>
    )
  }

  const menuItems: MenuProps['items'] = [
    {
      key: 'credits',
      icon: <CreditCardOutlined />,
      label: (
        <div className="flex items-center justify-between">
          <span>我的积分</span>
          <Badge 
            count={user.credits} 
            showZero 
            color="blue"
            style={{ marginLeft: 8 }}
          />
        </div>
      ),
      onClick: handleRefresh,
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ]

  return (
    <Dropdown menu={{ items: menuItems }} placement="bottomRight" arrow>
      <Button type="text" className="flex items-center">
        <Space>
          <Avatar size="small" icon={<UserOutlined />} />
          <span className="hidden sm:inline">{user.username}</span>
          <Badge 
            count={user.credits} 
            showZero 
            color="blue" 
            size="small"
            className="hidden sm:inline"
          />
        </Space>
      </Button>
    </Dropdown>
  )
}
