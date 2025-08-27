import { AntDesign } from '@expo/vector-icons'
import * as Haptics from 'expo-haptics'
import { Tabs } from 'expo-router'
import React from 'react'
import { Dimensions, Platform, StyleSheet } from 'react-native'

const { width } = Dimensions.get('window')

const TabsLayout = () => {
  // Haptic feedback function
  const triggerHaptic = () => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    } else {
      Haptics.selectionAsync()
    }
  }

  return (
    <Tabs
      screenOptions={{
        // Modern color scheme with gradient-like effect
        tabBarActiveTintColor: '#10B981',
        tabBarInactiveTintColor: '#9CA3AF',
        
        // Enhanced styling
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 0,
          elevation: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.1,
          shadowRadius: 12,
          height: Platform.OS === 'ios' ? 88 : 70,
          paddingBottom: Platform.OS === 'ios' ? 28 : 12,
          paddingTop: 12,
          borderRadius: 24,
          marginHorizontal: 16,
          marginBottom: Platform.OS === 'ios' ? 0 : 16,
          position: 'absolute',
          overflow: 'hidden',
        },
        
        // Icon and label styling
        tabBarIconStyle: {
          marginBottom: -4,
        },
        
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
          letterSpacing: 0.5,
        },
        
        // Smooth transitions
        tabBarBackground: () => null,
      }}
    >
      <Tabs.Screen 
        name="index"
        listeners={{
          tabPress: () => triggerHaptic(),
        }}
        options={{
          headerShown: false,
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size, focused }) => (
            <AntDesign 
              name={focused ? "home" : "home"} 
              size={focused ? size + 2 : size} 
              color={color}
              style={[
                styles.icon,
                focused && styles.activeIcon
              ]}
            />
          ),

        }}
      />
      
      <Tabs.Screen 
        name="search"
        listeners={{
          tabPress: () => triggerHaptic(),
        }}
        options={{
          headerShown: false,
          tabBarLabel: 'Search',
          tabBarIcon: ({ color, size, focused }) => (
            <AntDesign 
              name="search1" 
              size={focused ? size + 2 : size} 
              color={color}
              style={[
                styles.icon,
                focused && styles.activeIcon
              ]}
            />
          ),
        }}
      />
      
      <Tabs.Screen 
        name="create"
        listeners={{
          tabPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
          },
        }}
        options={{
          headerShown: false,
          tabBarLabel: 'Create',
          tabBarStyle: { display: 'none' },
          tabBarIcon: ({ color, size, focused }) => (
            <AntDesign 
              name="pluscircleo" 
              size={focused ? size + 4 : size + 2} 
              color={focused ? '#10B981' : '#10B981'}
              style={[
                styles.createIcon,
                focused && styles.activeCreateIcon
              ]}
            />
          ),

        }}
      />
      
      <Tabs.Screen 
        name="notifications"
        listeners={{
          tabPress: () => triggerHaptic(),
        }}
        options={{
          headerShown: false,
          tabBarLabel: 'Alerts',
          tabBarIcon: ({ color, size, focused }) => (
            <AntDesign 
              name="bells"
              size={focused ? size + 2 : size} 
              color={color}
              style={[
                styles.icon,
                focused && styles.activeIcon
              ]}
            />
          ),
        }}
      />
      
      <Tabs.Screen 
        name="profile"
        listeners={{
          tabPress: () => triggerHaptic(),
        }}
        options={{
          headerShown: false,
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <AntDesign 
              name="user" 
              size={focused ? size + 2 : size} 
              color={color}
              style={[
                styles.icon,
                focused && styles.activeIcon
              ]}
            />
          ),
        }}
      />
    </Tabs>
  )
}

export default TabsLayout

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 0,
    elevation: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    height: Platform.OS === 'ios' ? 88 : 70,
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
    paddingTop: 12,
    borderRadius: 24,
    marginHorizontal: 16,
    marginBottom: Platform.OS === 'ios' ? 0 : 16,
    position: 'absolute',
    overflow: 'hidden',
    borderTopColor: 'transparent',
  },
  
  icon: {
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0,
    shadowRadius: 3,
    transform: [{ scale: 1 }],
  },
  
  activeIcon: {
    shadowOpacity: 0.3,
    transform: [{ scale: 1.1 }],
  },
  
  createIcon: {
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    transform: [{ scale: 1 }],
  },
  
  activeCreateIcon: {
    shadowOpacity: 0.6,
    transform: [{ scale: 1.15 }],
  },
  

})



// import { AntDesign } from '@expo/vector-icons'
// import { Tabs } from 'expo-router'
// import React from 'react'
// import { StyleSheet } from 'react-native'

// const TabsLayout = () => {
//   return (
//     <Tabs
//       screenOptions={{
//         tabBarActiveTintColor: '#10B981', // Green accent color
//         tabBarInactiveTintColor: '#6B7280', // Gray for inactive tabs4
//         tabBarActiveBackgroundColor: '#FFFFFF', // White background for active tab
//         tabBarStyle: { elevation: 4 }, // Add shadow to tab bar
//       }}
//     >
//       <Tabs.Screen name="index"
//       options={{
//         headerShown: false,
//         tabBarLabel: 'Home',
//         tabBarIcon: ({ color, size}) => (
//             <AntDesign name="home" size={size} color={color} />
//         )
//       }}/>
//       <Tabs.Screen name="search"
//       options={{
//         headerShown: false,
//         tabBarLabel: 'Search',
//         tabBarIcon: ({ color, size}) => (
//             <AntDesign name="search1" size={size} color={color} />
//         )
//       }}/>
//       <Tabs.Screen name="create"
//       options={{
//         headerShown: false,
//         tabBarLabel: 'Create',
//         tabBarStyle: { display: 'none' },
//         tabBarIcon: ({ color, size}) => (
//             <AntDesign name="pluscircleo" size={size} color={color} />
//         )
//       }}/>
//       <Tabs.Screen name="notifications"
//       options={{
//         headerShown: false,
//         tabBarLabel: 'Notifications',
//         tabBarIcon: ({ color, size}) => (
//             <AntDesign name="bells" size={size} color={color} />
//         )
//       }}/>
//       <Tabs.Screen name="profile"
//       options={{
//         headerShown: false,
//         tabBarLabel: 'Profile',
//         tabBarIcon: ({ color, size}) => (
//             <AntDesign name="user" size={size} color={color} />
//         )
//       }}/>

//     </Tabs>
//   )
// }

// export default TabsLayout

// const styles = StyleSheet.create({})