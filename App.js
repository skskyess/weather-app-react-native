import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { View, Text, TextInput, Button, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import axios from 'axios';

const Stack = createStackNavigator();
const API_KEY = '2b47f54880b19558fbd0fb1c5da294cf';
const INITIAL_CITIES = ['Almaty', 'Tashkent', 'Aktobe', 'Shymkent'];

const LoginScreen = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    if (username === 'admin' && password === '1234') {
      navigation.replace('Posts');
    }
  };

  return (
    <View style={styles.container}>
      <TextInput style={styles.input} placeholder="Username" value={username} onChangeText={setUsername} />
      <TextInput style={styles.input} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
      <Button title="Login" onPress={handleLogin} />
    </View>
  );
};
const PostsScreen = ({ navigation }) => {
  const [posts, setPosts] = useState([]);
  const [cities, setCities] = useState(INITIAL_CITIES);
  const [newCity, setNewCity] = useState('');

  useEffect(() => {
    fetchWeatherData();
  }, [cities]);

  const fetchWeatherData = async () => {
    try {
      const requests = cities.map(async (city) => {
        try {
          const res = await axios.get(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
          );
          return res.data;
        } catch (err) {
          console.log(`Город "${city}" не найден`);
          return null;
        }
      });

      const results = await Promise.all(requests);
      setPosts(results.filter((item) => item !== null));
    } catch (error) {
      console.error(error);
    }
  };

  const addCity = () => {
    if (newCity && !cities.includes(newCity)) {
      setCities([...cities, newCity]);
      setNewCity('');
    }
  };

  const removeCity = (city) => {
    setCities(cities.filter((c) => c !== city));
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Enter city name"
        value={newCity}
        onChangeText={setNewCity}
      />
      <Button title="Add City" onPress={addCity} />
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.post}
            onPress={() => navigation.navigate('PostDetails', { post: item })}
          >
            <Text style={styles.title}>{item.name}</Text>
            <View style={styles.centeredText}>
              <Text>{item.weather[0].description}</Text>
              <Text>{item.main.temp}°C</Text>
            </View>
            <Button title="Remove" onPress={() => removeCity(item.name)} />
          </TouchableOpacity>
        )}
      />
    </View>
  );
};


const PostDetailsScreen = ({ route }) => {
  const { post } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{post.name}</Text>
      <Text>Temperature: {post.main.temp}°C</Text>
      <Text>Weather: {post.weather[0].description}</Text>
      <Text>Humidity: {post.main.humidity}%</Text>
      <Text>Wind Speed: {post.wind.speed} m/s</Text>
    </View>
  );
};

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Posts" component={PostsScreen} />
        <Stack.Screen name="PostDetails" component={PostDetailsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}


const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 20 
  },
  input: { 
    width: '80%', 
    height: 40, borderWidth: 1, 
    marginBottom: 10, 
    paddingHorizontal: 10 
  },
  post: { 
    padding: 20, 
    borderBottomWidth: 1, 
    backgroundColor: '#87CEFA', 
    marginBottom: 5 
  },
  title: { 
    fontSize: 18, 
    fontWeight: 'bold',
    textAlign: "center"
  },
  centeredText: { 
    alignItems: 'center', 
    marginTop: 5 
  },
});
