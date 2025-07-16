import React from 'react';
import { useSelector } from 'react-redux';

// Components
import { UserDesc } from './user-description';

// Selectors
import { selectAccountUsername, selectProfileImgSrc } from '../../../selectors/account';

export const UserMe = () => {
  const username: string = useSelector(selectAccountUsername);
  const userImage = useSelector(selectProfileImgSrc);
  return <UserDesc username={username} image={userImage} />;
};
