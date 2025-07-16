/* eslint-disable no-useless-escape */
export const NUMBERS_AND_COMMAS_DOTS: RegExp = /^[0-9]{1,2}([,.][0-9]{1,2})?$/;

export const NUMBER_ONLY_REGEX: RegExp = /^[0-9]*$/;

export const PASSWORD_REGEX: RegExp = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])[\w~@#$%^&*+=`|{}:;!.?"()[\]-]{8,}$/;

export const EMAIL_REGEX: RegExp =
  /^(([^<>()\[\]\.,;:\s@\"]+(\.[^<>()\[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i;

export const GAMER_TAG_REGEX: RegExp = /^(?:[a-z0-9]*_)?[a-z0-9]*$/i;

export const ONE_NUMBER: RegExp = /\d/;

export const LOWERCASE: RegExp = /[a-z]/;

export const UPPERCASE: RegExp = /[A-Z]/;

export const NO_SYMBOLS_REGEX: RegExp = /[&\/\-_\\!@^#,+=|\\\()$~%.'":*?<>{}]/g;

export const IMAGE_URL: RegExp = /(https?:\/\/[^\s]+\.(jpg|jpeg|png|gif))(?=\?|$)([\w.%-?=&;]*)/gi;
// modified the perfect url regular expression https://urlregex.com/
export const LINK_REGEX: RegExp =
  /\b((([A-Za-z]{3,9}):)?(?:\/\/)?(?:[\-;:&=\+\$,\w]+@)?([A-Za-z0-9\-]+\.[A-Za-z0-9\.\-]+)|(?:www\.|[\-;:&=\+\$,\w]+@)([A-Za-z0-9\.\-]+))((?:\/[\+~%\/\.\w\-_]*)?\??(?:[\-\+=&;%@\.\w_]*)#?(?:[\.\!\/\\\w]*))?\b/gi;

export const YOUTUBE_REGEX = /(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/i;

export const HASHTAG_REGEX: RegExp = /#\w+/gm;
