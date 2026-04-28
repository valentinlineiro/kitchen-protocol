/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  deleteDoc, 
  onSnapshot, 
  query, 
  serverTimestamp,
  updateDoc
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { Recipe, ShoppingItem } from '../types';

export const dataService = {
  // --- Custom Recipes ---
  async saveRecipe(userId: string, recipe: Recipe) {
    const path = `users/${userId}/customRecipes`;
    try {
      const docRef = doc(db, path, recipe.id);
      await setDoc(docRef, {
        ...recipe,
        ownerId: userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${path}/${recipe.id}`);
    }
  },

  async deleteRecipe(userId: string, recipeId: string) {
    const path = `users/${userId}/customRecipes`;
    try {
      await deleteDoc(doc(db, path, recipeId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${path}/${recipeId}`);
    }
  },

  async updateRecipeNutrition(userId: string, recipeId: string, nutrition: any) {
    const path = `users/${userId}/customRecipes`;
    try {
      await updateDoc(doc(db, path, recipeId), {
        nutrition,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${path}/${recipeId}`);
    }
  },

  onRecipesUpdate(userId: string, callback: (recipes: Recipe[]) => void) {
    const path = `users/${userId}/customRecipes`;
    const q = query(collection(db, path));
    return onSnapshot(q, (snapshot) => {
      const recipes = snapshot.docs.map(doc => doc.data() as Recipe);
      callback(recipes);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  // --- Favorites ---
  async toggleFavorite(userId: string, recipeId: string, isFavorite: boolean) {
    const path = `users/${userId}/favorites`;
    try {
      const docRef = doc(db, path, recipeId);
      if (isFavorite) {
        await deleteDoc(docRef);
      } else {
        await setDoc(docRef, {
          recipeId,
          savedAt: serverTimestamp()
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${path}/${recipeId}`);
    }
  },

  onFavoritesUpdate(userId: string, callback: (favoriteIds: string[]) => void) {
    const path = `users/${userId}/favorites`;
    const q = query(collection(db, path));
    return onSnapshot(q, (snapshot) => {
      const ids = snapshot.docs.map(doc => doc.id);
      callback(ids);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  // --- Shopping List ---
  async addShoppingItems(userId: string, items: ShoppingItem[]) {
    const path = `users/${userId}/shoppingList`;
    try {
      for (const item of items) {
        await setDoc(doc(db, path, item.id), item);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async toggleShoppingItem(userId: string, itemId: string, checked: boolean) {
    const path = `users/${userId}/shoppingList`;
    try {
      await updateDoc(doc(db, path, itemId), { checked });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${path}/${itemId}`);
    }
  },

  async removeShoppingItem(userId: string, itemId: string) {
    const path = `users/${userId}/shoppingList`;
    try {
      await deleteDoc(doc(db, path, itemId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${path}/${itemId}`);
    }
  },

  async clearShoppingList(userId: string, items: ShoppingItem[]) {
    const path = `users/${userId}/shoppingList`;
    try {
      for (const item of items) {
        await deleteDoc(doc(db, path, item.id));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  onShoppingUpdate(userId: string, callback: (items: ShoppingItem[]) => void) {
    const path = `users/${userId}/shoppingList`;
    const q = query(collection(db, path));
    return onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => doc.data() as ShoppingItem);
      callback(items);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  }
};
