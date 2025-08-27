import { useUser } from '@clerk/clerk-expo';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import React, { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const HomePage = () => {
  const { user } = useUser();
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState(null);
  const [locationName, setLocationName] = useState('Current Location');

  const categories = [
    { id: 1, name: 'Beef Cattle', icon: '🐄', color: '#EF4444', bgColor: '#FEF2F2' },
    { id: 2, name: 'Goats', icon: '🐐', color: '#F59E0B', bgColor: '#FFFBEB' },
    { id: 3, name: 'Sheep', icon: '🐑', color: '#8B5CF6', bgColor: '#F5F3FF' },
    { id: 4, name: 'Bulls', icon: '🐂', color: '#059669', bgColor: '#ECFDF5' },
  ];

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Please allow location access to find livestock near you.');
        return;
      }

      const currentLocation: any = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);

      // Reverse geocoding to get location name
      const address = await Location.reverseGeocodeAsync({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });

      if (address[0]) {
        const { city, region, country } = address[0];
        setLocationName(`${city || region}, ${country}`);
      }
    } catch (error: any) {
      Alert.alert('Error', 'Failed to get your location. Please try again.', error);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
    <ScrollView style={styles.container} 
    showsVerticalScrollIndicator={false}
    contentContainerStyle={styles.scrollContent}
        bounces={true}
        overScrollMode="auto"
    >
      {/** Header */}
      <View style={styles.header}>
        {/* Left side - Profile */}
        <TouchableOpacity style={styles.profileContainer} activeOpacity={0.8}>
          <Image
            source={{ uri: user?.imageUrl || 'https://via.placeholder.com/150' }}
            style={styles.profileImage}
          />
          <View style={styles.onlineIndicator} />
        </TouchableOpacity>

        {/* Center - App Name & Location */}
        <View style={styles.centerContent}>
          <Text style={styles.appName}>LiveStock NK</Text>
          <View style={styles.locationContainer}>
            <Ionicons name="location-outline" size={12} color="#10B981" />
            <Text style={styles.locationText}>Northern Kenya</Text>
          </View>
        </View>

        {/* Right side - Notifications & Menu */}
        <View style={styles.rightActions}>
          <TouchableOpacity style={styles.iconButton} activeOpacity={0.7}>
            <Ionicons name="notifications-outline" size={24} color="#374151" />
            <View style={styles.notificationBadge}>
              <Text style={styles.badgeText}>3</Text>
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.iconButton} activeOpacity={0.7}>
            <Ionicons name="search-outline" size={24} color="#374151" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Market Stats Bar */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>247</Text>
          <Text style={styles.statLabel}>Active Listings</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>89</Text>
          <Text style={styles.statLabel}>Sold Today</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>1.2k</Text>
          <Text style={styles.statLabel}>Total Users</Text>
        </View>
      </View>

      {/* Greeting Section */}
      <View style={styles.greetingSection}>
        <Text style={styles.greetingText}>
          Welcome back, {user?.firstName || 'Trader'}! 👋
        </Text>
        <Text style={styles.subGreeting}>
          Ready to trade some livestock today?
        </Text>
      </View>

      {/* Search Section */}
      {/* <View style={styles.searchSection}>
        <Text style={styles.searchTitle}>What livestock are you looking for?</Text>
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Ionicons name="search-outline" size={20} color="#9CA3AF" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search cattle, goats, sheep..."
              placeholderTextColor="#9CA3AF"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            <TouchableOpacity 
              style={styles.locationButton} 
              onPress={requestLocationPermission}
              activeOpacity={0.7}
            >
              <Ionicons name="location-outline" size={18} color="#10B981" />
              <Text style={styles.locationButtonText} numberOfLines={1}>
                {locationName}
              </Text>
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity style={styles.filterButton} activeOpacity={0.8}>
            <MaterialIcons name="tune" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View> */}

            {/* Search Section */}
      <View style={styles.searchSection}>
        <Text style={styles.searchTitle}>What livestock are you looking for?</Text>
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Ionicons name="search-outline" size={20} color="#9CA3AF" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search cattle, goats, sheep..."
              placeholderTextColor="#9CA3AF"
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
            />
            <TouchableOpacity 
              style={styles.locationButton} 
              onPress={requestLocationPermission}
              activeOpacity={0.7}
            >
              <Ionicons name="location-outline" size={16} color="#10B981" />
              <Text style={styles.locationButtonText} numberOfLines={1}>
                {locationName}
              </Text>
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity style={styles.filterButton} activeOpacity={0.8}>
            <MaterialIcons name="tune" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Categories Section */}
      <View style={styles.categoriesSection}>
        <Text style={styles.sectionTitle}>Categories</Text>
        <View style={styles.categoriesGrid}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[styles.categoryCard, { backgroundColor: category.bgColor }]}
              activeOpacity={0.8}
            >
              <View style={[styles.categoryIconContainer, { backgroundColor: category.color }]}>
                <Text style={styles.categoryIcon}>{category.icon}</Text>
              </View>
              <Text style={styles.categoryName}>{category.name}</Text>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>
                  {Math.floor(Math.random() * 50) + 10}+ Available
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Bottom Padding for Tab Navigation */}
        <View style={styles.bottomSpacer} />
    </ScrollView>
  </SafeAreaView>
  );
};

export default HomePage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#10B981', // Match header background for smooth transition
  },
  scrollContent: {
    paddingBottom: 100, // Extra space for bottom tab navigation
    minHeight: '100%', // Ensure full height for proper scrolling
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  profileContainer: {
    position: 'relative',
  },
  profileImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#10B981',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 16,
  },
  appName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    letterSpacing: 0.5,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  locationText: {
    fontSize: 12,
    color: '#10B981',
    marginLeft: 2,
    fontWeight: '500',
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    position: 'relative',
    padding: 8,
    marginLeft: 4,
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#EF4444',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 1,
    justifyContent: 'space-around',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10B981',
  },
  statLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 8,
  },
  greetingSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginTop: 1,
  },
  greetingText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  subGreeting: {
    fontSize: 14,
    color: '#6B7280',
  },
  searchSection: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    marginTop: 12,
    marginHorizontal: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 4,
  },
  searchTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 18,
    textAlign: 'center',
    lineHeight: 24,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
    paddingVertical: 4,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#10B981',
    marginLeft: 8,
    maxWidth: 120,
  },
  locationButtonText: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '500',
    marginLeft: 4,
  },
  filterButton: {
    backgroundColor: '#10B981',
    padding: 12,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  categoriesSection: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  categoryCard: {
    width: '47%',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
    marginBottom: 12,
  },
  categoryIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 3.84,
    elevation: 4,
  },
  categoryIcon: {
    fontSize: 28,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  categoryBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#10B981',
  },
  categoryBadgeText: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '500',
  },
    bottomSpacer: {
    height: 40, // Additional space for better scrolling experience
    backgroundColor: 'transparent',
  },
});

// import { useUser } from '@clerk/clerk-expo';
// import { Ionicons } from '@expo/vector-icons';
// import React from 'react';
// import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';

// const HomePage = () => {
//   const { user } = useUser();

//   return (
//     <SafeAreaView style={styles.container}>
//       {/** Header */}
//       <View style={styles.header}>
//         {/* Left side - Profile */}
//         <TouchableOpacity style={styles.profileContainer} activeOpacity={0.8}>
//           <Image
//             source={{ uri: user?.imageUrl || 'https://via.placeholder.com/150' }}
//             style={styles.profileImage}
//           />
//           <View style={styles.onlineIndicator} />
//         </TouchableOpacity>

//         {/* Center - App Name & Location */}
//         <View style={styles.centerContent}>
//           <Text style={styles.appName}>LiveStock NK</Text>
//           <View style={styles.locationContainer}>
//             <Ionicons name="location-outline" size={12} color="#10B981" />
//             <Text style={styles.locationText}>Northern Kenya</Text>
//           </View>
//         </View>

//         {/* Right side - Notifications & Menu */}
//         <View style={styles.rightActions}>
//           <TouchableOpacity style={styles.iconButton} activeOpacity={0.7}>
//             <Ionicons name="notifications-outline" size={24} color="#374151" />
//             <View style={styles.notificationBadge}>
//               <Text style={styles.badgeText}>3</Text>
//             </View>
//           </TouchableOpacity>
          
//           <TouchableOpacity style={styles.iconButton} activeOpacity={0.7}>
//             <Ionicons name="search-outline" size={24} color="#374151" />
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* Market Stats Bar */}
//       <View style={styles.statsBar}>
//         <View style={styles.statItem}>
//           <Text style={styles.statNumber}>247</Text>
//           <Text style={styles.statLabel}>Active Listings</Text>
//         </View>
//         <View style={styles.statDivider} />
//         <View style={styles.statItem}>
//           <Text style={styles.statNumber}>89</Text>
//           <Text style={styles.statLabel}>Sold Today</Text>
//         </View>
//         <View style={styles.statDivider} />
//         <View style={styles.statItem}>
//           <Text style={styles.statNumber}>1.2k</Text>
//           <Text style={styles.statLabel}>Total Users</Text>
//         </View>
//       </View>

//       {/* Greeting Section */}
//       <View style={styles.greetingSection}>
//         <Text style={styles.greetingText}>
//           Welcome back, {user?.firstName || 'Trader'}! 👋
//         </Text>
//         <Text style={styles.subGreeting}>
//           Ready to trade some livestock today?
//         </Text>
//       </View>

//       <Text>HomePage Content Goes Here</Text>
//     </SafeAreaView>
//   );
// };

// export default HomePage;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#F9FAFB',
//   },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: '#FFFFFF',
//     shadowColor: '#000',
//     shadowOffset: {
//       width: 0,
//       height: 2,
//     },
//     shadowOpacity: 0.1,
//     shadowRadius: 3.84,
//     elevation: 5,
//   },
//   profileContainer: {
//     position: 'relative',
//   },
//   profileImage: {
//     width: 48,
//     height: 48,
//     borderRadius: 24,
//     borderWidth: 2,
//     borderColor: '#10B981',
//   },
//   onlineIndicator: {
//     position: 'absolute',
//     bottom: 2,
//     right: 2,
//     width: 12,
//     height: 12,
//     borderRadius: 6,
//     backgroundColor: '#10B981',
//     borderWidth: 2,
//     borderColor: '#FFFFFF',
//   },
//   centerContent: {
//     flex: 1,
//     alignItems: 'center',
//     marginHorizontal: 16,
//   },
//   appName: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     color: '#1F2937',
//     letterSpacing: 0.5,
//   },
//   locationContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginTop: 2,
//   },
//   locationText: {
//     fontSize: 12,
//     color: '#10B981',
//     marginLeft: 2,
//     fontWeight: '500',
//   },
//   rightActions: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   iconButton: {
//     position: 'relative',
//     padding: 8,
//     marginLeft: 4,
//   },
//   notificationBadge: {
//     position: 'absolute',
//     top: 4,
//     right: 4,
//     backgroundColor: '#EF4444',
//     borderRadius: 8,
//     minWidth: 16,
//     height: 16,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   badgeText: {
//     color: '#FFFFFF',
//     fontSize: 10,
//     fontWeight: 'bold',
//   },
//   statsBar: {
//     flexDirection: 'row',
//     backgroundColor: '#FFFFFF',
//     paddingVertical: 12,
//     paddingHorizontal: 16,
//     marginTop: 1,
//     justifyContent: 'space-around',
//     shadowColor: '#000',
//     shadowOffset: {
//       width: 0,
//       height: 1,
//     },
//     shadowOpacity: 0.05,
//     shadowRadius: 2,
//     elevation: 2,
//   },
//   statItem: {
//     alignItems: 'center',
//     flex: 1,
//   },
//   statNumber: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#10B981',
//   },
//   statLabel: {
//     fontSize: 11,
//     color: '#6B7280',
//     marginTop: 2,
//     textAlign: 'center',
//   },
//   statDivider: {
//     width: 1,
//     backgroundColor: '#E5E7EB',
//     marginHorizontal: 8,
//   },
//   greetingSection: {
//     backgroundColor: '#FFFFFF',
//     padding: 16,
//     marginTop: 1,
//   },
//   greetingText: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#1F2937',
//     marginBottom: 4,
//   },
//   subGreeting: {
//     fontSize: 14,
//     color: '#6B7280',
//   },
// });



// // import { useUser } from '@clerk/clerk-expo';
// // import { Ionicons } from '@expo/vector-icons';
// // import * as Haptics from 'expo-haptics';
// // import { LinearGradient } from 'expo-linear-gradient';
// // import * as Location from 'expo-location';
// // import React, { useEffect, useState } from 'react';
// // import {
// //   ActivityIndicator,
// //   Alert,
// //   Dimensions,
// //   Image,
// //   ScrollView,
// //   StyleSheet,
// //   Text,
// //   TouchableOpacity,
// //   View
// // } from 'react-native';
// // import Animated, { FadeIn, FadeInDown, SlideInUp } from 'react-native-reanimated';
// // import { SafeAreaView } from 'react-native-safe-area-context';

// // const { width } = Dimensions.get('window');

// // interface LocationData {
// //   coords: {
// //     latitude: number;
// //     longitude: number;
// //   };
// // }

// // interface LocationInfo {
// //   city: string;
// //   country: string;
// //   region: string;
// // }

// // const Home = () => {
// //   const { user } = useUser();
// //   const [location, setLocation] = useState<LocationData | null>(null);
// //   const [locationInfo, setLocationInfo] = useState<LocationInfo | null>(null);
// //   const [errorMsg, setErrorMsg] = useState<string | null>(null);
// //   const [isLoadingLocation, setIsLoadingLocation] = useState(false);

// //   useEffect(() => {
// //     requestLocation();
// //   }, []);

// //   const getLocationInfo = async (latitude: number, longitude: number) => {
// //     try {
// //       const reverseGeocode = await Location.reverseGeocodeAsync({
// //         latitude,
// //         longitude,
// //       });
      
// //       if (reverseGeocode.length > 0) {
// //         const location = reverseGeocode[0];
// //         setLocationInfo({
// //           city: location.city || location.subregion || 'Unknown City',
// //           country: location.country || 'Unknown Country',
// //           region: location.region || location.subregion || '',
// //         });
// //       }
// //     } catch (error) {
// //       console.error('Error getting location info:', error);
// //     }
// //   };

// //   const requestLocation = async () => {
// //     setIsLoadingLocation(true);
    
// //     try {
// //       // Request foreground location permission
// //       const { status } = await Location.requestForegroundPermissionsAsync();
      
// //       if (status !== 'granted') {
// //         setErrorMsg('Permission to access location was denied');
// //         Alert.alert(
// //           'Permission Denied', 
// //           'Please enable location permissions in your device settings to get accurate delivery information.'
// //         );
// //         setIsLoadingLocation(false);
// //         return;
// //       }

// //       // Get current location
// //       const currentLocation = await Location.getCurrentPositionAsync({
// //         accuracy: Location.Accuracy.High,
// //       });
      
// //       setLocation(currentLocation);
// //       setErrorMsg(null);
      
// //       // Get readable location info
// //       await getLocationInfo(
// //         currentLocation.coords.latitude, 
// //         currentLocation.coords.longitude
// //       );
      
// //     } catch (error) {
// //       setErrorMsg('Error fetching location');
// //       console.error('Location error:', error);
// //       Alert.alert('Location Error', 'Unable to fetch your current location. Please try again.');
// //     } finally {
// //       setIsLoadingLocation(false);
// //     }
// //   };

// //   const triggerHaptic = () => {
// //     Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
// //   };

// //   const formatTime = () => {
// //     const now = new Date();
// //     const hours = now.getHours();
// //     const minutes = now.getMinutes().toString().padStart(2, '0');
// //     const period = hours >= 12 ? 'PM' : 'AM';
// //     const displayHours = hours % 12 || 12;
// //     return `${displayHours}:${minutes} ${period}`;
// //   };

// //   const getGreeting = () => {
// //     const hour = new Date().getHours();
// //     if (hour < 12) return 'Good Morning';
// //     if (hour < 17) return 'Good Afternoon';
// //     return 'Good Evening';
// //   };

// //   return (
// //     <SafeAreaView style={styles.container}>
// //       <ScrollView showsVerticalScrollIndicator={false}>
// //         {/* Enhanced Header */}
// //         <LinearGradient
// //           colors={['#667eea', '#764ba2']}
// //           start={{ x: 0, y: 0 }}
// //           end={{ x: 1, y: 1 }}
// //           style={styles.header}
// //         >
// //           <View style={styles.headerContent}>
// //             {/* User Section */}
// //             <Animated.View entering={FadeInDown.duration(600)} style={styles.userSection}>
// //               <TouchableOpacity onPress={triggerHaptic} style={styles.avatarContainer}>
// //                 <Image
// //                   source={{ uri: user?.imageUrl || 'https://via.placeholder.com/56' }}
// //                   style={styles.avatar}
// //                 />
// //                 <View style={styles.onlineIndicator} />
// //               </TouchableOpacity>
              
// //               <View style={styles.textContainer}>
// //                 <Animated.Text entering={FadeIn.duration(800)} style={styles.greeting}>
// //                   {getGreeting()}, {user?.firstName || user?.emailAddresses[0]?.emailAddress}! 👋
// //                 </Animated.Text>
// //                 <Animated.Text entering={FadeIn.duration(1000)} style={styles.subtitle}>
// //                   Welcome to FugoMart
// //                 </Animated.Text>
// //                 <Animated.Text entering={FadeIn.duration(1200)} style={styles.timeText}>
// //                   {formatTime()}
// //                 </Animated.Text>
// //               </View>
// //             </Animated.View>

// //             {/* Icon Section */}
// //             <View style={styles.iconSection}>
// //               <Animated.View entering={FadeIn.duration(1200)}>
// //                 <TouchableOpacity
// //                   style={styles.iconButton}
// //                   onPress={triggerHaptic}
// //                   activeOpacity={0.7}
// //                 >
// //                   <Ionicons name="search" size={22} color="#667eea" />
// //                 </TouchableOpacity>
// //               </Animated.View>
              
// //               <Animated.View entering={FadeIn.duration(1400)}>
// //                 <TouchableOpacity
// //                   style={styles.iconButton}
// //                   onPress={triggerHaptic}
// //                   activeOpacity={0.7}
// //                 >
// //                   <Ionicons name="notifications-outline" size={22} color="#667eea" />
// //                   <View style={styles.notificationBadge}>
// //                     <Text style={styles.badgeText}>3</Text>
// //                   </View>
// //                 </TouchableOpacity>
// //               </Animated.View>
// //             </View>
// //           </View>

// //           {/* Location Section */}
// //           <Animated.View entering={SlideInUp.duration(800).delay(400)} style={styles.locationSection}>
// //             <TouchableOpacity 
// //               onPress={() => {
// //                 triggerHaptic();
// //                 requestLocation();
// //               }}
// //               activeOpacity={0.7}
// //               style={styles.locationButton}
// //             >
// //               <View style={styles.locationContent}>
// //                 {isLoadingLocation ? (
// //                   <ActivityIndicator size="small" color="#FFFFFF" />
// //                 ) : (
// //                   <Ionicons name="location" size={16} color="#FFFFFF" />
// //                 )}

// //                 <View style={styles.locationTextContainer}>
// //                   {errorMsg ? (
// //                     <Text style={styles.locationError}>Tap to enable location</Text>
// //                   ) : locationInfo ? (
// //                     <>
// //                       <Text style={styles.locationPrimary}>
// //                         {locationInfo.city}
// //                       </Text>
// //                       <Text style={styles.locationSecondary}>
// //                         {locationInfo.region}, {locationInfo.country}
// //                       </Text>
// //                     </>
// //                   ) : (
// //                     <Text style={styles.locationPrimary}>
// //                       {isLoadingLocation ? 'Getting location...' : 'Tap to get location'}
// //                     </Text>
// //                   )}
// //                 </View>
// //               </View>
              
// //               <Ionicons name="chevron-down" size={16} color="#FFFFFF" />
// //             </TouchableOpacity>
// //           </Animated.View>
// //         </LinearGradient>

// //         {/* Main Content Area */}
// //         <View style={styles.mainContent}>
// //           <Animated.View entering={FadeIn.duration(1000).delay(600)} style={styles.welcomeCard}>
// //             <LinearGradient
// //               colors={['#ffecd2', '#fcb69f']}
// //               start={{ x: 0, y: 0 }}
// //               end={{ x: 1, y: 1 }}
// //               style={styles.cardGradient}
// //             >
// //               <Text style={styles.cardTitle}>Start Shopping</Text>
// //               <Text style={styles.cardSubtitle}>
// //                 Discover amazing products in your area
// //               </Text>
// //               <TouchableOpacity style={styles.cardButton} onPress={triggerHaptic}>
// //                 <Text style={styles.cardButtonText}>Explore Now</Text>
// //                 <Ionicons name="arrow-forward" size={16} color="#667eea" />
// //               </TouchableOpacity>
// //             </LinearGradient>
// //           </Animated.View>

// //           {/* Quick Actions */}
// //           <Animated.View entering={FadeIn.duration(1000).delay(800)} style={styles.quickActions}>
// //             <Text style={styles.sectionTitle}>Quick Actions</Text>
// //             <View style={styles.actionsGrid}>
// //               {[
// //                 { icon: 'storefront', label: 'Browse', color: '#10B981' },
// //                 { icon: 'heart', label: 'Wishlist', color: '#F59E0B' },
// //                 { icon: 'receipt', label: 'Orders', color: '#EF4444' },
// //                 { icon: 'person', label: 'Profile', color: '#8B5CF6' },
// //               ].map((action, index) => (
// //                 <TouchableOpacity
// //                   key={action.label}
// //                   style={styles.actionItem}
// //                   onPress={triggerHaptic}
// //                   activeOpacity={0.7}
// //                 >
// //                   <View style={[styles.actionIcon, { backgroundColor: action.color }]}>
// //                     <Ionicons name={action.icon as any} size={24} color="#FFFFFF" />
// //                   </View>
// //                   <Text style={styles.actionLabel}>{action.label}</Text>
// //                 </TouchableOpacity>
// //               ))}
// //             </View>
// //           </Animated.View>
// //         </View>
// //       </ScrollView>
// //     </SafeAreaView>
// //   );
// // };

// // export default Home;

// // const styles = StyleSheet.create({
// //   container: {
// //     flex: 1,
// //     backgroundColor: '#F8FAFC',
// //   },
// //   header: {
// //     paddingHorizontal: 20,
// //     paddingTop: 16,
// //     paddingBottom: 24,
// //     borderBottomLeftRadius: 24,
// //     borderBottomRightRadius: 24,
// //   },
// //   headerContent: {
// //     flexDirection: 'row',
// //     alignItems: 'flex-start',
// //     justifyContent: 'space-between',
// //     marginBottom: 20,
// //   },
// //   userSection: {
// //     flexDirection: 'row',
// //     alignItems: 'center',
// //     flex: 1,
// //   },
// //   avatarContainer: {
// //     position: 'relative',
// //     marginRight: 16,
// //   },
// //   avatar: {
// //     width: 56,
// //     height: 56,
// //     borderRadius: 28,
// //     borderWidth: 3,
// //     borderColor: '#FFFFFF',
// //   },
// //   onlineIndicator: {
// //     position: 'absolute',
// //     bottom: 2,
// //     right: 2,
// //     width: 16,
// //     height: 16,
// //     borderRadius: 8,
// //     backgroundColor: '#10B981',
// //     borderWidth: 2,
// //     borderColor: '#FFFFFF',
// //   },
// //   textContainer: {
// //     flex: 1,
// //   },
// //   greeting: {
// //     fontSize: 22,
// //     fontWeight: '700',
// //     color: '#FFFFFF',
// //     marginBottom: 4,
// //   },
// //   subtitle: {
// //     fontSize: 15,
// //     color: 'rgba(255, 255, 255, 0.9)',
// //     marginBottom: 2,
// //   },
// //   timeText: {
// //     fontSize: 13,
// //     color: 'rgba(255, 255, 255, 0.7)',
// //   },
// //   iconSection: {
// //     flexDirection: 'row',
// //     alignItems: 'center',
// //   },
// //   iconButton: {
// //     marginLeft: 12,
// //     backgroundColor: '#FFFFFF',
// //     borderRadius: 16,
// //     padding: 12,
// //     position: 'relative',
// //     shadowColor: '#000',
// //     shadowOpacity: 0.1,
// //     shadowOffset: { width: 0, height: 4 },
// //     shadowRadius: 8,
// //     elevation: 4,
// //   },
// //   notificationBadge: {
// //     position: 'absolute',
// //     top: -4,
// //     right: -4,
// //     backgroundColor: '#EF4444',
// //     borderRadius: 10,
// //     width: 20,
// //     height: 20,
// //     justifyContent: 'center',
// //     alignItems: 'center',
// //   },
// //   badgeText: {
// //     color: '#FFFFFF',
// //     fontSize: 10,
// //     fontWeight: '600',
// //   },
// //   locationSection: {
// //     marginTop: 8,
// //   },
// //   locationButton: {
// //     backgroundColor: 'rgba(255, 255, 255, 0.2)',
// //     borderRadius: 16,
// //     padding: 16,
// //     flexDirection: 'row',
// //     alignItems: 'center',
// //     justifyContent: 'space-between',
// //   },
// //   locationContent: {
// //     flexDirection: 'row',
// //     alignItems: 'center',
// //     flex: 1,
// //   },
// //   locationTextContainer: {
// //     marginLeft: 12,
// //     flex: 1,
// //   },
// //   locationPrimary: {
// //     color: '#FFFFFF',
// //     fontSize: 16,
// //     fontWeight: '600',
// //   },
// //   locationSecondary: {
// //     color: 'rgba(255, 255, 255, 0.8)',
// //     fontSize: 13,
// //     marginTop: 2,
// //   },
// //   locationError: {
// //     color: 'rgba(255, 255, 255, 0.9)',
// //     fontSize: 14,
// //     fontStyle: 'italic',
// //   },
// //   mainContent: {
// //     padding: 20,
// //   },
// //   welcomeCard: {
// //     borderRadius: 20,
// //     overflow: 'hidden',
// //     marginBottom: 24,
// //     shadowColor: '#000',
// //     shadowOpacity: 0.1,
// //     shadowOffset: { width: 0, height: 4 },
// //     shadowRadius: 12,
// //     elevation: 6,
// //   },
// //   cardGradient: {
// //     padding: 24,
// //   },
// //   cardTitle: {
// //     fontSize: 24,
// //     fontWeight: '700',
// //     color: '#1F2937',
// //     marginBottom: 8,
// //   },
// //   cardSubtitle: {
// //     fontSize: 16,
// //     color: '#6B7280',
// //     marginBottom: 20,
// //     lineHeight: 24,
// //   },
// //   cardButton: {
// //     backgroundColor: '#FFFFFF',
// //     borderRadius: 12,
// //     paddingVertical: 14,
// //     paddingHorizontal: 20,
// //     flexDirection: 'row',
// //     alignItems: 'center',
// //     justifyContent: 'center',
// //     alignSelf: 'flex-start',
// //   },
// //   cardButtonText: {
// //     color: '#667eea',
// //     fontSize: 16,
// //     fontWeight: '600',
// //     marginRight: 8,
// //   },
// //   quickActions: {
// //     marginTop: 8,
// //   },
// //   sectionTitle: {
// //     fontSize: 20,
// //     fontWeight: '700',
// //     color: '#1F2937',
// //     marginBottom: 16,
// //   },
// //   actionsGrid: {
// //     flexDirection: 'row',
// //     flexWrap: 'wrap',
// //     justifyContent: 'space-between',
// //   },
// //   actionItem: {
// //     width: (width - 60) / 4,
// //     alignItems: 'center',
// //     marginBottom: 20,
// //   },
// //   actionIcon: {
// //     width: 56,
// //     height: 56,
// //     borderRadius: 28,
// //     justifyContent: 'center',
// //     alignItems: 'center',
// //     marginBottom: 8,
// //     shadowColor: '#000',
// //     shadowOpacity: 0.1,
// //     shadowOffset: { width: 0, height: 2 },
// //     shadowRadius: 8,
// //     elevation: 4,
// //   },
// //   actionLabel: {
// //     fontSize: 14,
// //     fontWeight: '500',
// //     color: '#374151',
// //     textAlign: 'center',
// //   },
// // });



// // // import { useUser } from '@clerk/clerk-expo';
// // // import { Ionicons } from '@expo/vector-icons';
// // // import * as Haptics from 'expo-haptics'; // Using expo-haptics
// // // import { LinearGradient } from 'expo-linear-gradient';
// // // import * as Location from 'expo-location';
// // // import React, { useState } from 'react';
// // // import { Alert, Image, StyleSheet, TouchableOpacity, View } from 'react-native';
// // // import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
// // // import { SafeAreaView } from 'react-native-safe-area-context';

// // // const Home = () => {
// // //   const { user } = useUser();
// // //   const [location, setLocation] = useState<any>(null);
// // //   const [errorMsg, setErrorMsg] = useState<string | null>(null);

// // //   const requestLocation = async () => {
// // //     // Request foreground location permission
// // //     let { status } = await Location.requestForegroundPermissionsAsync();
// // //     if (status !== 'granted') {
// // //       setErrorMsg('Permission to access location was denied');
// // //       Alert.alert('Permission Denied', 'Please enable location permissions in your device settings.');
// // //       return;
// // //     }

// // //     // Get current location
// // //     try {
// // //       let location = await Location.getCurrentPositionAsync({
// // //         accuracy: Location.Accuracy.High,
// // //       });
// // //       setLocation(location);
// // //       setErrorMsg(null);
// // //       console.log('Current location:', location);
// // //     } catch (error) {
// // //       setErrorMsg('Error fetching location');
// // //       console.error(error);
// // //     }
// // //   }

// // //   const triggerHaptic = () => {
// // //     Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); // Light haptic feedback
// // //   };

// // //   return (
// // //     <SafeAreaView style={styles.container}>
// // //       {/* Header */}
// // //       <LinearGradient
// // //         colors={['#F9FAFB', '#E5E7EB']}
// // //         style={styles.header}
// // //       >
// // //         <View style={styles.headerContent}>
// // //           {/* User Section */}
// // //           <Animated.View entering={FadeInDown.duration(600)} style={styles.userSection}>
// // //             <TouchableOpacity onPress={triggerHaptic}>
// // //               <Image
// // //                 source={{ uri: user?.imageUrl || 'https://via.placeholder.com/48' }} // Fallback image
// // //                 style={styles.avatar}
// // //               />
// // //             </TouchableOpacity>
// // //             <View style={styles.textContainer}>
// // //               <Animated.Text entering={FadeIn.duration(800)} style={styles.greeting}>
// // //                 Hello, {user?.firstName || 'User'} 👋
// // //               </Animated.Text>
// // //               <Animated.Text entering={FadeIn.duration(1000)} style={styles.subtitle}>
// // //                   Welcome to FugoMart
// // //               </Animated.Text>
// // //             </View>
// // //           </Animated.View>

// // //           {/* Icon Section */}
// // //           <View style={styles.iconSection}>
// // //             <Animated.View entering={FadeIn.duration(1200)}>
// // //               <TouchableOpacity
// // //                 style={styles.iconButton}
// // //                 onPress={triggerHaptic}
// // //                 activeOpacity={0.7}
// // //               >
// // //                 <Ionicons name="search" size={24} color="#1F2937" />
// // //               </TouchableOpacity>
// // //             </Animated.View>
// // //             <Animated.View entering={FadeIn.duration(1400)}>
// // //               <TouchableOpacity
// // //                 style={styles.iconButton}
// // //                 onPress={triggerHaptic}
// // //                 activeOpacity={0.7}
// // //               >
// // //                 <Ionicons name="notifications-outline" size={24} color="#1F2937" />
// // //               </TouchableOpacity>
// // //             </Animated.View>
// // //           </View>
// // //         </View>
// // //       </LinearGradient>
// // //     </SafeAreaView>
// // //   );
// // // };

// // // export default Home;

// // // const styles = StyleSheet.create({
// // //   container: {
// // //     flex: 1,
// // //     backgroundColor: '#F9FAFB', // Light gray background
// // //   },
// // //   header: {
// // //     paddingHorizontal: 16,
// // //     paddingTop: 12,
// // //     paddingBottom: 16,
// // //     elevation: 4, // Android shadow
// // //     shadowColor: '#000', // iOS shadow
// // //     shadowOpacity: 0.1,
// // //     shadowOffset: { width: 0, height: 4 },
// // //     shadowRadius: 8,
// // //   },
// // //   headerContent: {
// // //     flexDirection: 'row',
// // //     alignItems: 'center',
// // //     justifyContent: 'space-between',
// // //   },
// // //   userSection: {
// // //     flexDirection: 'row',
// // //     alignItems: 'center',
// // //   },
// // //   avatar: {
// // //     width: 48,
// // //     height: 48,
// // //     borderRadius: 24,
// // //     marginRight: 12,
// // //     borderWidth: 2,
// // //     borderColor: '#10B981', // Green accent for avatar border
// // //   },
// // //   textContainer: {
// // //     flexDirection: 'column',
// // //     justifyContent: 'center',
// // //   },
// // //   greeting: {
// // //     fontSize: 20,
// // //     fontWeight: '700',
// // //     color: '#1F2937',
// // //     lineHeight: 24,
// // //   },
// // //   subtitle: {
// // //     fontSize: 14,
// // //     color: '#6B7280',
// // //     marginTop: 4,
// // //     lineHeight: 18,
// // //   },
// // //   iconSection: {
// // //     flexDirection: 'row',
// // //     alignItems: 'center',
// // //   },
// // //   iconButton: {
// // //     marginLeft: 16,
// // //     backgroundColor: '#FFFFFF',
// // //     borderRadius: 12,
// // //     padding: 8,
// // //     elevation: 2,
// // //     shadowColor: '#000',
// // //     shadowOpacity: 0.05,
// // //     shadowOffset: { width: 0, height: 2 },
// // //     shadowRadius: 4,
// // //   },
// // // });



// // // // import { useUser } from '@clerk/clerk-expo';
// // // // import { Ionicons } from '@expo/vector-icons';
// // // // import React from 'react';
// // // // import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
// // // // import { SafeAreaView } from 'react-native-safe-area-context';
// // // // // import Ionicons from 'react-native-vector-icons/Ionicons'; // icons

// // // // const Home = () => {
// // // //   const { user } = useUser();

// // // //   return (
// // // //     <SafeAreaView style={styles.container}>
// // // //       {/* Header */}
// // // //       <View style={styles.header}>
// // // //         <View style={styles.userSection}>
// // // //           <Image 
// // // //             source={{ uri: user?.imageUrl }} 
// // // //             style={styles.avatar} 
// // // //           />
// // // //           <Text style={styles.greeting}>Hello, {user?.firstName} 👋</Text>
// // // //         </View>

// // // //         <View style={styles.iconSection}>
// // // //           <TouchableOpacity style={styles.iconButton}>
// // // //             <Ionicons name="search" size={24} color="#333" />
// // // //           </TouchableOpacity>
// // // //           <TouchableOpacity style={styles.iconButton}>
// // // //             <Ionicons name="notifications-outline" size={24} color="#333" />
// // // //           </TouchableOpacity>
// // // //         </View>
// // // //       </View>
// // // //       <View style={{ paddingHorizontal: 16 }}>
// // // //         <Text style={styles.subtitle}>
// // // //           Welcome to the largest livestock marketplace in Kenya!
// // // //         </Text>
// // // //       </View>      
// // // //     </SafeAreaView>
// // // //   );
// // // // };

// // // // export default Home;

// // // // const styles = StyleSheet.create({
// // // //   container: {
// // // //     flex: 1,
// // // //     backgroundColor: '#F9FAFB',
// // // //   },
// // // //   header: {
// // // //     flexDirection: 'row',
// // // //     alignItems: 'center',
// // // //     justifyContent: 'space-between',
// // // //     paddingHorizontal: 16,
// // // //     paddingTop: 8,
// // // //     paddingBottom: 12,
// // // //     elevation: 2, // Android shadow
// // // //     shadowColor: '#000', // iOS shadow
// // // //     shadowOpacity: 0.05,
// // // //     shadowOffset: { width: 0, height: 4 },
// // // //     shadowRadius: 4,
// // // //   },
// // // //   userSection: {
// // // //     flexDirection: 'row',
// // // //     alignItems: 'center',
// // // //   },
// // // //   avatar: {
// // // //     width: 40,
// // // //     height: 40,
// // // //     borderRadius: 20,
// // // //     marginRight: 10,
// // // //   },
// // // //   greeting: {
// // // //     fontSize: 18,
// // // //     fontWeight: '600',
// // // //     color: '#111',
// // // //   },
// // // //   iconSection: {
// // // //     flexDirection: 'row',
// // // //   },
// // // //   iconButton: {
// // // //     marginLeft: 12,
// // // //   },
// // // //   subtitle: {
// // // //     fontSize: 14,
// // // //     color: '#6B7280',
// // // //     marginTop: 16,
// // // //   },
// // // // });




// // // // // import { useUser } from '@clerk/clerk-expo';
// // // // // import React from 'react';
// // // // // import { Image, StyleSheet, Text, View } from 'react-native';

// // // // // import { SafeAreaView } from 'react-native-safe-area-context';

// // // // // const Home = () => {

// // // // //   const { user } = useUser();

// // // // //   return (
// // // // //     <SafeAreaView className='flex-1 bg-gray-100'>
// // // // //       <View className='flex-1 px-4 pt-4'>
// // // // //         <View className='flex flex-row pt-3 justify-items-center gap-2 px-4'>
// // // // //           <Image source={{ uri: user?.imageUrl }} className='w-10 h-10 rounded-full' />
// // // // //           <View className='flex flex-col justify-center'>
// // // // //             <Text className='text-lg font-semibold pt-3'>
// // // // //               Hi, {user?.firstName} 👋
// // // // //             </Text>
// // // // //             <Text className=' text-gray-500 mt-2'>
// // // // //               Welcome to the largest livestock marketplace!
// // // // //             </Text>
// // // // //           </View>
// // // // //         </View>
// // // // //       </View>
// // // // //     </SafeAreaView>
// // // // //   )
// // // // // }

// // // // // export default Home

// // // // // const styles = StyleSheet.create({})